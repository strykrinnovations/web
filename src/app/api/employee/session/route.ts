import { NextResponse } from "next/server";
import { verifyEmployeeRequest } from "@/lib/employee-auth";

export async function GET(request: Request) {
  const auth = await verifyEmployeeRequest(request);
  if (!auth.authorized) {
    return NextResponse.json({ authenticated: false }, { status: auth.status });
  }

  return NextResponse.json({
    authenticated: true,
    employee: auth.employee,
  });
}
