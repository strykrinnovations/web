import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME } from "@/lib/admin-auth";
import { EMPLOYEE_COOKIE_NAME } from "@/lib/employee-auth";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(ADMIN_COOKIE_NAME);
  response.cookies.delete(EMPLOYEE_COOKIE_NAME);
  return response;
}
