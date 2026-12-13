import { NextResponse, type NextRequest } from "next/server";
import { verifyAdminRequest } from "@/lib/admin-auth";
import { getSupabaseAdminClient } from "@/lib/supabase";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await verifyAdminRequest(request);
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return NextResponse.json({ error: "Invalid submission ID." }, { status: 400 });
  }

  const supabase = getSupabaseAdminClient();
  const { data: submission, error } = await supabase
    .from("task_submissions")
    .select("file_path, file_name")
    .eq("id", id)
    .maybeSingle();

  if (error || !submission?.file_path) {
    return NextResponse.json({ error: "Deliverable file not found." }, { status: 404 });
  }

  const { data: signed, error: signError } = await supabase.storage
    .from("deliverables")
    .createSignedUrl(submission.file_path, 120, {
      download: submission.file_name || true,
    });

  if (signError || !signed?.signedUrl) {
    return NextResponse.json(
      { error: "Unable to generate deliverable download link." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    url: signed.signedUrl,
    filename: submission.file_name,
  });
}
