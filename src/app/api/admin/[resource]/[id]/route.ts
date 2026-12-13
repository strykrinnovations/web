import { NextResponse, type NextRequest } from "next/server";
import { verifyAdminRequest } from "@/lib/admin-auth";
import {
  RESOURCE_CONFIG,
  buildResourcePayload,
  isAdminResource,
} from "@/lib/admin-crud";
import { getSupabaseAdminClient } from "@/lib/supabase";

const UUID_REGEX = /^[0-9a-f-]{36}$/i;

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ resource: string; id: string }> }
) {
  const auth = await verifyAdminRequest(request);
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { resource, id } = await context.params;
  if (!isAdminResource(resource)) {
    return NextResponse.json({ error: "Unknown resource." }, { status: 404 });
  }
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid record ID." }, { status: 400 });
  }

  const config = RESOURCE_CONFIG[resource];
  if (!config.allowUpdate) {
    return NextResponse.json(
      { error: "Updates are not supported on this resource." },
      { status: 405 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const built = buildResourcePayload(resource, body, false);
  if (built.error || !built.data) {
    return NextResponse.json(
      { error: built.error || "Invalid update payload." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from(config.table)
    .update(built.data)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ item: data });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ resource: string; id: string }> }
) {
  const auth = await verifyAdminRequest(request);
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { resource, id } = await context.params;
  if (!isAdminResource(resource)) {
    return NextResponse.json({ error: "Unknown resource." }, { status: 404 });
  }
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid record ID." }, { status: 400 });
  }

  const config = RESOURCE_CONFIG[resource];
  if (!config.allowDelete) {
    return NextResponse.json(
      { error: "Deletion is not allowed on this resource." },
      { status: 405 }
    );
  }

  const supabase = getSupabaseAdminClient();

  // If deleting an application with a stored resume, remove the file from private storage too
  if (resource === "applications") {
    const { data: appRecord } = await supabase
      .from("applications")
      .select("resume_path")
      .eq("id", id)
      .maybeSingle();
    if (appRecord?.resume_path) {
      await supabase.storage.from("resumes").remove([appRecord.resume_path]);
    }
  }

  const { error } = await supabase.from(config.table).delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ deleted: true, id });
}
