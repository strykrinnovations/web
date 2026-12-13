import { NextResponse } from "next/server";
import {
  getSupabaseAdminClient,
  isMissingRelationError,
  isSupabaseAdminConfigured,
} from "@/lib/supabase";
import {
  escapeLikePattern,
  getClientIp,
  isRateLimited,
  isValidEmail,
  sanitizeText,
} from "@/lib/validation";

export async function POST(request: Request) {
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Database service is not configured yet." },
      { status: 503 }
    );
  }

  const ip = getClientIp(request);
  if (isRateLimited(ip, "project_waitlist", 8, 10 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many waitlist requests. Please try again shortly." },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  if (sanitizeText(body.company_website, 100)) {
    return NextResponse.json(
      { message: "Your project waitlist request has been registered." },
      { status: 201 }
    );
  }

  const rawProjectId = sanitizeText(body.projectId, 80);
  const projectId = /^[0-9a-f-]{36}$/i.test(rawProjectId) ? rawProjectId : null;
  const projectName = sanitizeText(body.projectName, 160);
  const fullName = sanitizeText(body.fullName, 120);
  const email = sanitizeText(body.email, 254).toLowerCase();
  const organization = sanitizeText(body.organization, 160) || null;
  const useCase = sanitizeText(body.useCase, 1000) || null;

  if (!projectName) {
    return NextResponse.json(
      { error: "Please select a project." },
      { status: 400 }
    );
  }
  if (fullName.length < 2) {
    return NextResponse.json(
      { error: "Please enter your full name." },
      { status: 400 }
    );
  }
  if (!isValidEmail(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdminClient();

  let resolvedProjectId = projectId;
  if (!resolvedProjectId) {
    const { data: matchedProject } = await supabase
      .from("projects")
      .select("id")
      .ilike("name", escapeLikePattern(projectName))
      .maybeSingle();
    if (matchedProject?.id) {
      resolvedProjectId = matchedProject.id;
    }
  }

  const { error } = await supabase.from("project_waitlist").insert({
    project_id: resolvedProjectId,
    project_name: projectName,
    full_name: fullName,
    email,
    organization,
    use_case: useCase,
    status: "pending",
  });

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        {
          message: `You are already registered on the waitlist for ${projectName}.`,
          duplicate: true,
        },
        { status: 200 }
      );
    }
    if (isMissingRelationError(error)) {
      return NextResponse.json(
        {
          error:
            "Project waitlist table is not initialized yet. Please run supabase/schema.sql in Supabase SQL Editor.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: "Unable to register for the project waitlist right now." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      message: `Thank you! You have been added to the waitlist for ${projectName}.`,
    },
    { status: 201 }
  );
}
