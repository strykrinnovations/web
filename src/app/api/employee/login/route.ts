import { NextResponse } from "next/server";
import {
  EMPLOYEE_COOKIE_NAME,
  findActiveEmployeeForUser,
} from "@/lib/employee-auth";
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
  if (isRateLimited(ip, "employee_login", 10, 15 * 60 * 1000)) {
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
      { error: "Please enter a valid employee email and password." },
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

  const employee = await findActiveEmployeeForUser(data.user);
  if (!employee) {
    return NextResponse.json(
      {
        error:
          "No active employee profile is linked to this account. Contact an administrator.",
      },
      { status: 403 }
    );
  }

  const response = NextResponse.json({
    employee: {
      id: employee.id,
      email: employee.email,
      full_name: employee.full_name,
      role_title: employee.role_title,
      department: employee.department,
    },
  });

  response.cookies.set(EMPLOYEE_COOKIE_NAME, data.session.access_token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });

  return response;
}
