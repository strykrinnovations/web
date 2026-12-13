import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  getSupabaseAdminClient,
  isMissingRelationError,
  isSupabaseAdminConfigured,
} from "@/lib/supabase";
import {
  OPPORTUNITY_TYPES,
  getClientIp,
  isRateLimited,
  isValidEmail,
  isValidOptionalUrl,
  sanitizeText,
} from "@/lib/validation";

const MAX_RESUME_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);
const ALLOWED_EXTENSIONS = new Set(["pdf", "doc", "docx"]);

export async function POST(request: Request) {
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Database service is not configured yet." },
      { status: 503 }
    );
  }

  const ip = getClientIp(request);
  if (isRateLimited(ip, "careers_apply", 6, 15 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many applications submitted. Please try again shortly." },
      { status: 429 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form submission." }, { status: 400 });
  }

  // Honeypot anti-spam trap
  if (sanitizeText(formData.get("company_website"), 100)) {
    return NextResponse.json(
      { message: "Your application has been submitted successfully." },
      { status: 201 }
    );
  }

  const fullName = sanitizeText(formData.get("fullName"), 120);
  const email = sanitizeText(formData.get("email"), 254).toLowerCase();
  const phone = sanitizeText(formData.get("phone"), 32) || null;
  const collegeOrOrg = sanitizeText(formData.get("collegeOrOrg"), 180) || null;
  const portfolioUrl = sanitizeText(formData.get("portfolioUrl"), 300);
  const coverNote = sanitizeText(formData.get("coverNote"), 3000) || null;
  const roleTitle = sanitizeText(formData.get("roleTitle"), 140);
  const opportunityType =
    sanitizeText(formData.get("opportunityType"), 40) || "Internship";
  const rawOpportunityId = sanitizeText(formData.get("opportunityId"), 80);
  const opportunityId = /^[0-9a-f-]{36}$/i.test(rawOpportunityId)
    ? rawOpportunityId
    : null;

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
  if (!roleTitle) {
    return NextResponse.json(
      { error: "Please select or specify the role you are applying for." },
      { status: 400 }
    );
  }
  if (
    !OPPORTUNITY_TYPES.includes(
      opportunityType as (typeof OPPORTUNITY_TYPES)[number]
    )
  ) {
    return NextResponse.json(
      { error: "Please choose a valid opportunity type." },
      { status: 400 }
    );
  }
  if (!isValidOptionalUrl(portfolioUrl)) {
    return NextResponse.json(
      { error: "Portfolio/GitHub/LinkedIn URL must start with http:// or https://." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdminClient();
  let resumePath: string | null = null;
  let resumeFilename: string | null = null;

  const resumeFile = formData.get("resume");
  if (resumeFile instanceof File && resumeFile.size > 0) {
    if (resumeFile.size > MAX_RESUME_BYTES) {
      return NextResponse.json(
        { error: "Resume file size must be 5 MB or less." },
        { status: 400 }
      );
    }

    const ext = (resumeFile.name.split(".").pop() || "").toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext) || (resumeFile.type && !ALLOWED_MIME_TYPES.has(resumeFile.type))) {
      return NextResponse.json(
        { error: "Resume must be a PDF, DOC, or DOCX file." },
        { status: 400 }
      );
    }

    const safeFileName = `${Date.now()}-${crypto.randomUUID()}.${ext}`;
    const buffer = Buffer.from(await resumeFile.arrayBuffer());

    const isPdfSig = ext === "pdf" && buffer.subarray(0, 5).toString("ascii") === "%PDF-";
    const isDocxSig =
      ext === "docx" &&
      buffer.length >= 4 &&
      buffer[0] === 0x50 &&
      buffer[1] === 0x4b &&
      buffer[2] === 0x03 &&
      buffer[3] === 0x04;
    const isDocSig =
      ext === "doc" &&
      buffer.length >= 4 &&
      buffer[0] === 0xd0 &&
      buffer[1] === 0xcf &&
      buffer[2] === 0x11 &&
      buffer[3] === 0xe0;

    if (!isPdfSig && !isDocxSig && !isDocSig) {
      return NextResponse.json(
        { error: "Uploaded file contents do not match a valid PDF, DOC, or DOCX document." },
        { status: 400 }
      );
    }

    const { error: uploadError } = await supabase.storage
      .from("resumes")
      .upload(safeFileName, buffer, {
        contentType: resumeFile.type || "application/pdf",
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        {
          error:
            "Resume upload failed. Ensure the private 'resumes' storage bucket has been created via supabase/schema.sql.",
        },
        { status: 503 }
      );
    }

    resumePath = safeFileName;
    resumeFilename = sanitizeText(resumeFile.name, 160);
  }

  const { error: insertError } = await supabase.from("applications").insert({
    opportunity_id: opportunityId,
    role_title: roleTitle,
    opportunity_type: opportunityType,
    full_name: fullName,
    email,
    phone,
    college_or_org: collegeOrOrg,
    portfolio_url: portfolioUrl || null,
    cover_note: coverNote,
    resume_path: resumePath,
    resume_filename: resumeFilename,
    status: "Pending",
  });

  if (insertError) {
    if (resumePath) {
      await supabase.storage.from("resumes").remove([resumePath]);
    }
    if (isMissingRelationError(insertError)) {
      return NextResponse.json(
        {
          error:
            "Database tables are not initialized yet. Please run supabase/schema.sql in Supabase SQL Editor.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: "Unable to save your application right now. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      message:
        "Application received! Our team will review your details and get back to you.",
    },
    { status: 201 }
  );
}
