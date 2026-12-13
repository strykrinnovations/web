import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  isAuthorizedAdminEmail,
} from "@/lib/admin-auth";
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
  if (isRateLimited(ip, "unified_login", 12, 15 * 60 * 1000)) {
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
  const preferredRole = sanitizeText(body.preferredRole, 20) || "auto";

  if (!isValidEmail(email) || !password) {
    return NextResponse.json(
      { error: "Please enter a valid email address and password." },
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

  const [isAdmin, employee] = await Promise.all([
    isAuthorizedAdminEmail(data.user.email),
    findActiveEmployeeForUser(data.user),
  ]);

  const isEmployee = Boolean(employee);

  if (preferredRole === "admin" && !isAdmin) {
    return NextResponse.json(
      { error: "This account does not have administrator permissions." },
      { status: 403 }
    );
  }
  if (preferredRole === "employee" && !isEmployee) {
    return NextResponse.json(
      { error: "No active employee profile is linked to this account." },
      { status: 403 }
    );
  }
  if (!isAdmin && !isEmployee) {
    return NextResponse.json(
      {
        error:
          "Your account is not assigned an Admin or active Employee role. Contact an administrator.",
      },
      { status: 403 }
    );
  }

  const activeRole: "admin" | "employee" =
    preferredRole === "employee" && isEmployee
      ? "employee"
      : isAdmin
        ? "admin"
        : "employee";

  const response = NextResponse.json({
    roles: {
      isAdmin,
      isEmployee,
    },
    activeRole,
    user: {
      id: data.user.id,
      email: data.user.email,
    },
    employee: employee
      ? {
          id: employee.id,
          email: employee.email,
          full_name: employee.full_name,
          role_title: employee.role_title,
          department: employee.department,
        }
      : null,
  });

  const cookieOpts = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  };

  if (isAdmin) {
    response.cookies.set(ADMIN_COOKIE_NAME, data.session.access_token, cookieOpts);
  } else {
    response.cookies.delete(ADMIN_COOKIE_NAME);
  }

  if (isEmployee) {
    response.cookies.set(EMPLOYEE_COOKIE_NAME, data.session.access_token, cookieOpts);
  } else {
    response.cookies.delete(EMPLOYEE_COOKIE_NAME);
  }

  return response;
}
