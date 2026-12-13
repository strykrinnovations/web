import { NextResponse } from "next/server";
import { verifyEmployeeRequest } from "@/lib/employee-auth";
import { getSupabaseAdminClient } from "@/lib/supabase";

export async function GET(request: Request) {
  const auth = await verifyEmployeeRequest(request);
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabase = getSupabaseAdminClient();
  const employeeId = auth.employee.id;

  const [
    { data: tasks, error: tasksErr },
    { data: submissions, error: subErr },
    { data: announcements },
    { data: projects },
  ] = await Promise.all([
    supabase
      .from("employee_tasks")
      .select("*")
      .eq("employee_id", employeeId)
      .order("created_at", { ascending: false }),
    supabase
      .from("task_submissions")
      .select("*")
      .eq("employee_id", employeeId)
      .order("submitted_at", { ascending: false }),
    supabase
      .from("announcements")
      .select("id, title, summary, body, category, published_at, created_at")
      .eq("is_published", true)
      .order("published_at", { ascending: false })
      .limit(15),
    supabase.from("projects").select("id, name, slug, status, category"),
  ]);

  if (tasksErr || subErr) {
    return NextResponse.json(
      { error: "Unable to load employee workspace data." },
      { status: 500 }
    );
  }

  const projectMap = new Map(
    (projects ?? []).map((p) => [p.id, { name: p.name, slug: p.slug, status: p.status }])
  );

  const enrichedTasks = (tasks ?? []).map((task) => ({
    ...task,
    project: task.project_id ? projectMap.get(task.project_id) ?? null : null,
  }));

  return NextResponse.json({
    employee: auth.employee,
    tasks: enrichedTasks,
    submissions: submissions ?? [],
    announcements: announcements ?? [],
  });
}
