import { cookies } from "next/headers";
import type { User } from "@supabase/supabase-js";
import { getSupabaseAdminClient, isSupabaseAdminConfigured } from "./supabase";

export type TokenCheckResult =
  | { ok: true; user: User; token: string }
  | { ok: false; status: number; error: string };

/**
 * Shared server-side helper to extract a session token from an HttpOnly cookie
 * or Bearer header and verify it with Supabase Auth.
 */
export async function verifySupabaseSessionToken(
  cookieName: string,
  request?: Request
): Promise<TokenCheckResult> {
  if (!isSupabaseAdminConfigured()) {
    return {
      ok: false,
      status: 503,
      error: "Supabase server credentials are not configured.",
    };
  }

  let token: string | undefined;
  const authHeader = request?.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    token = authHeader.slice(7).trim();
  }

  if (!token) {
    const cookieStore = await cookies();
    token = cookieStore.get(cookieName)?.value;
  }

  if (!token) {
    return { ok: false, status: 401, error: "Authentication required." };
  }

  const supabaseAdmin = getSupabaseAdminClient();
  const { data, error } = await supabaseAdmin.auth.getUser(token);

  if (error || !data?.user) {
    return { ok: false, status: 401, error: "Invalid or expired session." };
  }

  return { ok: true, user: data.user, token };
}
