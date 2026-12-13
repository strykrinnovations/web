import { NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/admin-auth";
import { getSupabaseAdminClient, isMissingRelationError } from "@/lib/supabase";

const TABLES = [
  "enquiries",
  "applications",
  "waitlist_subscribers",
  "project_waitlist",
  "projects",
  "services",
  "opportunities",
  "events",
  "blog_posts",
  "announcements",
  "employees",
  "employee_tasks",
] as const;

export async function GET(request: Request) {
  const auth = await verifyAdminRequest(request);
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabase = getSupabaseAdminClient();
  const counts: Record<string, number> = {};
  const missingTables: string[] = [];

  await Promise.all(
    TABLES.map(async (table) => {
      const { count, error } = await supabase
        .from(table)
        .select("id", { count: "exact", head: true });
      if (error) {
        if (isMissingRelationError(error)) {
          missingTables.push(table);
        }
        counts[table] = 0;
      } else {
        counts[table] = count ?? 0;
      }
    })
  );

  const [{ count: pendingTasksCount }, { data: recentEnquiries }, { data: recentApplications }, { data: buckets }] =
    await Promise.all([
      supabase
        .from("employee_tasks")
        .select("id", { count: "exact", head: true })
        .in("status", ["pending", "ongoing", "submitted"]),
      supabase
        .from("enquiries")
        .select("id, name, email, category, subject, status, created_at")
        .order("created_at", { ascending: false })
        .limit(5),
      supabase
        .from("applications")
        .select("id, full_name, role_title, status, created_at")
        .order("created_at", { ascending: false })
        .limit(5),
      supabase.storage.listBuckets(),
    ]);

  const hasResumesBucket = Boolean(
    buckets?.some((bucket) => bucket.name === "resumes")
  );
  const hasDeliverablesBucket = Boolean(
    buckets?.some((bucket) => bucket.name === "deliverables")
  );

  return NextResponse.json({
    counts,
    pendingTasksCount: pendingTasksCount ?? 0,
    recentEnquiries: recentEnquiries ?? [],
    recentApplications: recentApplications ?? [],
    schemaReady: missingTables.length === 0,
    missingTables,
    hasResumesBucket,
    hasDeliverablesBucket,
  });
}
