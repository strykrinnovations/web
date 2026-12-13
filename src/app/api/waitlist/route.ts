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
  if (isRateLimited(ip, "waitlist", 15, 10 * 60 * 1000)) {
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

  if (sanitizeText(body.strykr_hp, 100)) {
    return NextResponse.json({ message: "Subscribed successfully." }, { status: 201 });
  }

  const email = sanitizeText(body.email, 254).toLowerCase();
  const source = sanitizeText(body.source, 60) || "website";

  if (!isValidEmail(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdminClient();
  const { data: existing, error: lookupError } = await supabase
    .from("waitlist_subscribers")
    .select("id, status, unsubscribe_token")
    .ilike("email", escapeLikePattern(email))
    .limit(1)
    .maybeSingle();

  if (lookupError) {
    if (isMissingRelationError(lookupError)) {
      return NextResponse.json(
        {
          error:
            "Database tables are not initialized yet. Please run supabase/schema.sql in Supabase SQL Editor.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: "Unable to verify subscription status. Please try again." },
      { status: 500 }
    );
  }

  if (existing) {
    const token = existing.unsubscribe_token;
    if (existing.status === "unsubscribed" || !existing.status) {
      const { error: reactivateErr } = await supabase
        .from("waitlist_subscribers")
        .update({ status: "subscribed", unsubscribed_at: null, source })
        .eq("id", existing.id);
      if (reactivateErr) {
        return NextResponse.json(
          { error: "Unable to reactivate your subscription right now." },
          { status: 500 }
        );
      }
      return NextResponse.json(
        {
          message: "Welcome back! Your newsletter subscription is now active.",
          unsubscribeToken: token,
          unsubscribeUrl: token ? `/unsubscribe?token=${token}` : "/unsubscribe",
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      {
        message: "You are already subscribed to Strykr Innovations updates.",
        duplicate: true,
        unsubscribeToken: token,
        unsubscribeUrl: token ? `/unsubscribe?token=${token}` : "/unsubscribe",
      },
      { status: 200 }
    );
  }

  const { data: inserted, error } = await supabase
    .from("waitlist_subscribers")
    .insert({ email, source, status: "subscribed" })
    .select("id, unsubscribe_token")
    .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { message: "You are already subscribed to our newsletter.", duplicate: true },
        { status: 200 }
      );
    }
    if (isMissingRelationError(error)) {
      return NextResponse.json(
        {
          error:
            "Database tables are not initialized yet. Please run supabase/schema.sql in Supabase SQL Editor.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: "Unable to save your subscription right now. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      message: "Thank you for subscribing to Strykr Innovations updates!",
      unsubscribeToken: inserted?.unsubscribe_token,
      unsubscribeUrl: inserted?.unsubscribe_token
        ? `/unsubscribe?token=${inserted.unsubscribe_token}`
        : "/unsubscribe",
    },
    { status: 201 }
  );
}
