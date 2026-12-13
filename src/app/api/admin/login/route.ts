import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  isAuthorizedAdminEmail,
} from "@/lib/admin-auth";
import {
  getSupabasePublicClient,
  isSupabaseAdminConfigured,
} from "@/lib/supabase";
import {
  getClientIp,
  isRateLimited,
  isValidEmail,
  sanitizeText,
} from "@/lib/validation";

export async function POST(request: Request) {
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Supabase credentials are not configured on the server." },
      { status: 503 }
    );
  }

  const ip = getClientIp(request);
  if (isRateLimited(ip, "admin_login", 10, 15 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait a few minutes." },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const email = sanitizeText(body.email, 254).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";

  if (!isValidEmail(email) || !password) {
    return NextResponse.json(
      { error: "Please enter a valid admin email and password." },
      { status: 400 }
    );
  }

  const supabase = getSupabasePublicClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.session?.access_token || !data.user) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  const allowed = await isAuthorizedAdminEmail(data.user.email);
  if (!allowed) {
    return NextResponse.json(
      { error: "This account is not authorized for admin access." },
      { status: 403 }
    );
  }

  const response = NextResponse.json({
    user: {
      id: data.user.id,
      email: data.user.email,
    },
  });

  response.cookies.set(ADMIN_COOKIE_NAME, data.session.access_token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });

  return response;
}
