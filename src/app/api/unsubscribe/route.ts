import { NextResponse } from "next/server";
import {
  getSupabaseAdminClient,
  isMissingRelationError,
  isSupabaseAdminConfigured,
} from "@/lib/supabase";
import {
  escapeLikePattern,
  getClientIp,
  isRateLimited,
  isValidEmail,
  sanitizeText,
} from "@/lib/validation";

export async function POST(request: Request) {
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Database service is not configured yet." },
      { status: 503 }
    );
  }

  const ip = getClientIp(request);
  if (isRateLimited(ip, "unsubscribe", 10, 10 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many requests. Please try again in a few minutes." },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const email = sanitizeText(body.email, 254).toLowerCase();
  const token = sanitizeText(body.token, 80);

  if (!token && !isValidEmail(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address or unsubscribe token." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdminClient();
  let query = supabase
    .from("waitlist_subscribers")
    .update({ status: "unsubscribed", unsubscribed_at: new Date().toISOString() });

  if (token && /^[0-9a-f-]{36}$/i.test(token)) {
    query = query.eq("unsubscribe_token", token);
  } else {
    query = query.ilike("email", escapeLikePattern(email));
  }

  const { data, error } = await query.select("id");

  if (error) {
    if (isMissingRelationError(error)) {
      return NextResponse.json(
        { error: "Database tables are not initialized yet." },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: "Unable to process unsubscribe request right now." },
      { status: 500 }
    );
  }

  if (!data || data.length === 0) {
    return NextResponse.json({
      message: "If that email was subscribed, it has been unsubscribed.",
    });
  }

  return NextResponse.json({
    message: "You have been unsubscribed from Strykr Innovations updates.",
  });
}
