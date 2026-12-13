import { NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/admin-auth";
import { verifyEmployeeRequest } from "@/lib/employee-auth";

export async function GET(request: Request) {
  const [adminAuth, employeeAuth] = await Promise.all([
    verifyAdminRequest(request),
    verifyEmployeeRequest(request),
  ]);

  const isAdmin = adminAuth.authorized;
  const isEmployee = employeeAuth.authorized;

  if (!isAdmin && !isEmployee) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  return NextResponse.json({
    authenticated: true,
    roles: {
      isAdmin,
      isEmployee,
    },
    adminUser: isAdmin
      ? { id: adminAuth.user.id, email: adminAuth.user.email }
      : null,
    employee: isEmployee ? employeeAuth.employee : null,
  });
}
