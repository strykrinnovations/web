import type { User } from "@supabase/supabase-js";
import { verifySupabaseSessionToken } from "./auth-helpers";
import { getSupabaseAdminClient, isSupabaseAdminConfigured } from "./supabase";
import { escapeLikePattern } from "./validation";

export const EMPLOYEE_COOKIE_NAME = "strykr_employee_token";

export interface EmployeeProfile {
  id: string;
  user_id: string | null;
  email: string;
  full_name: string;
  role_title: string;
  department: string;
  is_active: boolean;
  created_at: string;
}

export async function findActiveEmployeeForUser(
  user: Pick<User, "id" | "email">
): Promise<EmployeeProfile | null> {
  if (!isSupabaseAdminConfigured()) return null;

  const supabase = getSupabaseAdminClient();
  if (user.id) {
    const { data: byId } = await supabase
      .from("employees")
      .select("*")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .maybeSingle();
    if (byId) return byId as EmployeeProfile;
  }

  if (user.email) {
    const { data: byEmail } = await supabase
      .from("employees")
      .select("*")
      .ilike("email", escapeLikePattern(user.email.trim()))
      .eq("is_active", true)
      .maybeSingle();
    if (byEmail) {
      if (!byEmail.user_id && user.id) {
        await supabase
          .from("employees")
          .update({ user_id: user.id })
          .eq("id", byEmail.id);
      }
      return byEmail as EmployeeProfile;
    }
  }

  return null;
}

export type EmployeeAuthResult =
  | { authorized: true; user: User; employee: EmployeeProfile; token: string }
  | { authorized: false; status: number; error: string };

export async function verifyEmployeeRequest(
  request?: Request
): Promise<EmployeeAuthResult> {
  const session = await verifySupabaseSessionToken(EMPLOYEE_COOKIE_NAME, request);
  if (!session.ok) {
    return { authorized: false, status: session.status, error: session.error };
  }

  const employee = await findActiveEmployeeForUser(session.user);
  if (!employee) {
    return {
      authorized: false,
      status: 403,
      error: "Forbidden: active employee record not found for this account.",
    };
  }

  return {
    authorized: true,
    user: session.user,
    employee,
    token: session.token,
  };
}
