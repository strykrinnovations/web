"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

interface WaitlistFormProps {
  formClassName?: string;
  inputClassName?: string;
  buttonLabel?: string;
  variant?: "banner" | "sidebar";
}

export default function WaitlistForm({
  formClassName = "",
  inputClassName = "",
  buttonLabel = "Subscribe",
  variant = "banner",
}: WaitlistFormProps) {
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "error" | "success">("idle");
  const [message, setMessage] = useState("");
  const [unsubscribeUrl, setUnsubscribeUrl] = useState<string>("/unsubscribe");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    setStatus("idle");
    setMessage("");

    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmed,
          source: variant === "banner" ? "home_newsletter" : "blog_sidebar",
          strykr_hp: honeypot,
        }),
      });
      const data = (await res.json()) as {
        message?: string;
        error?: string;
        unsubscribeUrl?: string;
      };

      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Unable to subscribe right now.");
      } else {
        setStatus("success");
        setMessage(data.message || "Subscribed successfully!");
        if (data.unsubscribeUrl) {
          setUnsubscribeUrl(data.unsubscribeUrl);
        }
        setEmail("");
      }
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const isBanner = variant === "banner";

  return (
    <div>
      <form className={formClassName} onSubmit={handleSubmit} noValidate>
        <input
          type="text"
          name="strykr_hp"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          tabIndex={-1}
          autoComplete="new-password"
          aria-hidden="true"
          style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px" }}
        />
        <input
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          aria-label="Email address"
          placeholder={isBanner ? "Enter your email address" : "Your email address"}
          className={inputClassName}
          value={email}
          disabled={submitting}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status !== "idle") {
              setStatus("idle");
              setMessage("");
            }
          }}
          required
        />
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Subscribing..." : buttonLabel}
        </button>
      </form>
      {message && (
        <p
          role="status"
          style={{
            marginTop: "0.75rem",
            fontSize: "0.92rem",
            fontWeight: 500,
            color:
              status === "error"
                ? isBanner
                  ? "#fef2f2"
                  : "#dc2626"
                : isBanner
                  ? "#ffffff"
                  : "#0f766e",
          }}
        >
          {message}{" "}
          {status === "success" && (
            <Link
              href={unsubscribeUrl}
              style={{
                textDecoration: "underline",
                fontWeight: 600,
                color: isBanner ? "#ffffff" : "var(--color-accent-blue-hover)",
                marginLeft: "0.35rem",
              }}
            >
              Unsubscribe
            </Link>
          )}
        </p>
      )}
    </div>
  );
}
