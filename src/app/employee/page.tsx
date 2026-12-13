import type { Metadata } from "next";
import { redirect } from "next/navigation";
import EmployeeDashboard from "@/components/EmployeeDashboard";
import { verifyEmployeeRequest } from "@/lib/employee-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Employee Workspace",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function EmployeePage() {
  const auth = await verifyEmployeeRequest();
  if (!auth.authorized) {
    redirect("/login?role=employee");
  }
  return <EmployeeDashboard />;
}
