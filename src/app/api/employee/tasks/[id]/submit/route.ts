import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { verifyEmployeeRequest } from "@/lib/employee-auth";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { sanitizeText } from "@/lib/validation";

const MAX_DELIVERABLE_BYTES = 10 * 1024 * 1024;
const ALLOWED_EXTS = new Set([
  "pdf",
  "doc",
  "docx",
  "zip",
  "txt",
  "md",
  "png",
  "jpg",
  "jpeg",
]);

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await verifyEmployeeRequest(request);
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id: taskId } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(taskId)) {
    return NextResponse.json({ error: "Invalid task ID." }, { status: 400 });
  }

  const supabase = getSupabaseAdminClient();
  const { data: task } = await supabase
    .from("employee_tasks")
    .select("id, employee_id")
    .eq("id", taskId)
    .eq("employee_id", auth.employee.id)
    .maybeSingle();

  if (!task) {
    return NextResponse.json(
      { error: "Task not found or not assigned to you." },
      { status: 404 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid submission form." }, { status: 400 });
  }

  const notes = sanitizeText(formData.get("notes"), 4000);
  if (notes.length < 3) {
    return NextResponse.json(
      { error: "Please include submission notes describing your work." },
      { status: 400 }
    );
  }

  let filePath: string | null = null;
  let fileName: string | null = null;
  const uploaded = formData.get("file");

  if (uploaded instanceof File && uploaded.size > 0) {
    if (uploaded.size > MAX_DELIVERABLE_BYTES) {
      return NextResponse.json(
        { error: "Deliverable file must be 10 MB or smaller." },
        { status: 400 }
      );
    }

    const ext = (uploaded.name.split(".").pop() || "").toLowerCase();
    if (!ALLOWED_EXTS.has(ext)) {
      return NextResponse.json(
        { error: "Allowed file types: PDF, DOC, DOCX, ZIP, TXT, MD, PNG, JPG." },
        { status: 400 }
      );
    }

    const safePath = `${auth.employee.id}/${taskId}-${Date.now()}-${crypto.randomUUID()}.${ext}`;
    const buffer = Buffer.from(await uploaded.arrayBuffer());
    const { error: uploadErr } = await supabase.storage
      .from("deliverables")
      .upload(safePath, buffer, {
        contentType: uploaded.type || "application/octet-stream",
        upsert: false,
      });

    if (uploadErr) {
      return NextResponse.json(
        { error: "Failed to upload deliverable file to storage." },
        { status: 500 }
      );
    }

    filePath = safePath;
    fileName = sanitizeText(uploaded.name, 160);
  }

  const { data: submission, error: insertErr } = await supabase
    .from("task_submissions")
    .insert({
      task_id: taskId,
      employee_id: auth.employee.id,
      notes,
      file_path: filePath,
      file_name: fileName,
    })
    .select("*")
    .single();

  if (insertErr) {
    if (filePath) {
      await supabase.storage.from("deliverables").remove([filePath]);
    }
    return NextResponse.json(
      { error: "Could not save task submission." },
      { status: 500 }
    );
  }

  await supabase
    .from("employee_tasks")
    .update({ status: "submitted", updated_at: new Date().toISOString() })
    .eq("id", taskId)
    .eq("employee_id", auth.employee.id);

  return NextResponse.json({ submission }, { status: 201 });
}
