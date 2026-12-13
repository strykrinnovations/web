import { NextResponse, type NextRequest } from "next/server";
import { verifyEmployeeRequest } from "@/lib/employee-auth";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { TASK_STATUSES, sanitizeText } from "@/lib/validation";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await verifyEmployeeRequest(request);
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return NextResponse.json({ error: "Invalid task ID." }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const status = sanitizeText(body.status, 30);
  if (!TASK_STATUSES.includes(status as (typeof TASK_STATUSES)[number])) {
    return NextResponse.json({ error: "Invalid task status." }, { status: 400 });
  }

  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from("employee_tasks")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("employee_id", auth.employee.id)
    .select("*")
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json(
      { error: "Task not found or not assigned to you." },
      { status: 404 }
    );
  }

  return NextResponse.json({ task: data });
}
