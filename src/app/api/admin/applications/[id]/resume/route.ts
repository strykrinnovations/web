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
    return NextResponse.json({ error: "Invalid application ID." }, { status: 400 });
  }

  const supabase = getSupabaseAdminClient();
  const { data: appRecord, error } = await supabase
    .from("applications")
    .select("resume_path, resume_filename")
    .eq("id", id)
    .maybeSingle();

  if (error || !appRecord?.resume_path) {
    return NextResponse.json({ error: "Resume not found." }, { status: 404 });
  }

  const { data: signed, error: signError } = await supabase.storage
    .from("resumes")
    .createSignedUrl(appRecord.resume_path, 120, {
      download: appRecord.resume_filename || true,
    });

  if (signError || !signed?.signedUrl) {
    return NextResponse.json(
      { error: "Unable to generate resume download link." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    url: signed.signedUrl,
    filename: appRecord.resume_filename,
  });
}
