"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import formStyles from "@/components/Forms.module.css";

export default function UnsubscribeForm() {
  const searchParams = useSearchParams();
  const tokenParam = searchParams.get("token")?.trim() || "";

  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!tokenParam) return;
    let cancelled = false;
    fetch("/api/unsubscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: tokenParam }),
    })
      .then(async (res) => ({
        ok: res.ok,
        data: (await res.json()) as { message?: string; error?: string },
      }))
      .catch(() => ({
        ok: false,
        data: { error: "Network error while unsubscribing." },
      }))
      .then(({ ok, data }) => {
        if (cancelled) return;
        const payload = data as { message?: string; error?: string };
        setFeedback({
          type: ok ? "success" : "error",
          text: ok
            ? payload.message || "You have been unsubscribed."
            : payload.error || "Unable to unsubscribe with this token.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [tokenParam]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setFeedback({ type: "error", text: "Please enter a valid email address." });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/unsubscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Unable to process your request.",
        });
      } else {
        setFeedback({
          type: "success",
          text: data.message || "You have been unsubscribed.",
        });
        setEmail("");
      }
    } catch {
      setFeedback({ type: "error", text: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className={formStyles.formCard} onSubmit={handleSubmit} noValidate>
      <div className={formStyles.field}>
        <label htmlFor="unsub-email">Subscribed Email Address *</label>
        <input
          id="unsub-email"
          type="email"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          required
        />
      </div>

      {feedback && (
        <div
          role="status"
          className={
            feedback.type === "success"
              ? formStyles.alertSuccess
              : formStyles.alertError
          }
        >
          {feedback.text}
        </div>
      )}

      <div className={formStyles.submitRow}>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Processing..." : "Unsubscribe"}
        </button>
      </div>
    </form>
  );
}
