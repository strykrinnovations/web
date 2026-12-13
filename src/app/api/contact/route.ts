import { NextResponse } from "next/server";
import {
  getSupabaseAdminClient,
  isMissingRelationError,
  isSupabaseAdminConfigured,
} from "@/lib/supabase";
import {
  ENQUIRY_CATEGORIES,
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
  if (isRateLimited(ip, "contact", 6, 10 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many enquiries sent. Please wait a few minutes before trying again." },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  // Honeypot anti-spam trap
  if (sanitizeText(body.company_website, 100)) {
    return NextResponse.json(
      { message: "Your enquiry has been submitted successfully." },
      { status: 201 }
    );
  }

  const name = sanitizeText(body.name, 120);
  const email = sanitizeText(body.email, 254).toLowerCase();
  const phone = sanitizeText(body.phone, 32) || null;
  const organization = sanitizeText(body.organization, 160) || null;
  const rawCategory = sanitizeText(body.category, 40) || "General";
  const subject = sanitizeText(body.subject, 180);
  const message = sanitizeText(body.message, 4000);

  if (name.length < 2) {
    return NextResponse.json(
      { error: "Please enter your full name (at least 2 characters)." },
      { status: 400 }
    );
  }

  if (!isValidEmail(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  if (
    !ENQUIRY_CATEGORIES.includes(
      rawCategory as (typeof ENQUIRY_CATEGORIES)[number]
    )
  ) {
    return NextResponse.json(
      { error: "Please select a valid enquiry category." },
      { status: 400 }
    );
  }

  if (subject.length < 3) {
    return NextResponse.json(
      { error: "Please provide a brief subject for your enquiry." },
      { status: 400 }
    );
  }

  if (message.length < 10) {
    return NextResponse.json(
      { error: "Please enter a message of at least 10 characters." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdminClient();
  const { error } = await supabase.from("enquiries").insert({
    name,
    email,
    phone,
    organization,
    category: rawCategory,
    subject,
    message,
    status: "New",
  });

  if (error) {
    if (isMissingRelationError(error)) {
      return NextResponse.json(
        {
          error:
            "Database tables are not initialized yet. Please run supabase/schema.sql in Supabase SQL Editor.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: "Could not submit your enquiry right now. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      message:
        "Thank you! Your enquiry has been received by Team Strykr. We typically respond within 24 hours.",
    },
    { status: 201 }
  );
}
