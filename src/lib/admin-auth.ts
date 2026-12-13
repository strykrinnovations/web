import type { User } from "@supabase/supabase-js";
import { verifySupabaseSessionToken } from "./auth-helpers";
import { escapeLikePattern } from "./validation";
import {
  getSupabaseAdminClient,
  isMissingRelationError,
  isSupabaseAdminConfigured,
} from "./supabase";

export const ADMIN_COOKIE_NAME = "strykr_admin_token";

const DEFAULT_ADMIN_EMAILS = ["strykrinnovations@gmail.com"];

function getEnvAdminEmails(): Set<string> {
  const raw = process.env.ADMIN_EMAILS || "";
  const extra = raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return new Set([...DEFAULT_ADMIN_EMAILS, ...extra]);
}

export async function isAuthorizedAdminEmail(
  email: string | undefined
): Promise<boolean> {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();

  if (getEnvAdminEmails().has(normalized)) {
    return true;
  }

  if (!isSupabaseAdminConfigured()) {
    return false;
  }

  const admin = getSupabaseAdminClient();
  const { data, error } = await admin
    .from("admin_users")
    .select("email")
    .ilike("email", escapeLikePattern(normalized))
    .maybeSingle();

  if (error) {
    if (isMissingRelationError(error)) {
      return getEnvAdminEmails().has(normalized);
    }
    return false;
  }

  return Boolean(data?.email);
}

export type AdminAuthResult =
  | { authorized: true; user: User; token: string }
  | { authorized: false; status: number; error: string };

export async function verifyAdminRequest(
  request?: Request
): Promise<AdminAuthResult> {
  const session = await verifySupabaseSessionToken(ADMIN_COOKIE_NAME, request);
  if (!session.ok) {
    return { authorized: false, status: session.status, error: session.error };
  }

  const allowed = await isAuthorizedAdminEmail(session.user.email);
  if (!allowed) {
    return {
      authorized: false,
      status: 403,
      error: "Forbidden: your account does not have admin access.",
    };
  }

  return {
    authorized: true,
    user: session.user,
    token: session.token,
  };
}
