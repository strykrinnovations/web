"use client";

import { useState, type FormEvent } from "react";
import { ENQUIRY_CATEGORIES } from "@/lib/validation";
import styles from "./Forms.module.css";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [organization, setOrganization] = useState("");
  const [category, setCategory] = useState<string>("General");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    if (name.trim().length < 2) {
      setFeedback({ type: "error", text: "Please enter your full name." });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setFeedback({ type: "error", text: "Please enter a valid email address." });
      return;
    }
    if (subject.trim().length < 3) {
      setFeedback({ type: "error", text: "Please add a short subject." });
      return;
    }
    if (message.trim().length < 10) {
      setFeedback({
        type: "error",
        text: "Please enter at least 10 characters in your message.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          organization: organization.trim(),
          category,
          subject: subject.trim(),
          message: message.trim(),
          company_website: honeypot,
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };

      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Unable to send your enquiry right now.",
        });
      } else {
        setFeedback({
          type: "success",
          text: data.message || "Enquiry submitted successfully!",
        });
        setName("");
        setEmail("");
        setPhone("");
        setOrganization("");
        setCategory("General");
        setSubject("");
        setMessage("");
      }
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while sending your enquiry. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className={styles.formCard} onSubmit={handleSubmit} noValidate>
      <input
        type="text"
        name="company_website"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className={styles.honeypot}
      />

      <div className={styles.row2}>
        <div className={styles.field}>
          <label htmlFor="contact-name">Full Name *</label>
          <input
            id="contact-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            required
          />
        </div>
        <div className={styles.field}>
          <label htmlFor="contact-email">Email Address *</label>
          <input
            id="contact-email"
            type="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            required
          />
        </div>
      </div>

      <div className={styles.row2}>
        <div className={styles.field}>
          <label htmlFor="contact-phone">Phone Number (Optional)</label>
          <input
            id="contact-phone"
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 ..."
          />
        </div>
        <div className={styles.field}>
          <label htmlFor="contact-org">Company / Organization (Optional)</label>
          <input
            id="contact-org"
            type="text"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            placeholder="Company or college name"
          />
        </div>
      </div>

      <div className={styles.row2}>
        <div className={styles.field}>
          <label htmlFor="contact-category">Enquiry Category *</label>
          <select
            id="contact-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {ENQUIRY_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat} Enquiry
              </option>
            ))}
          </select>
        </div>
        <div className={styles.field}>
          <label htmlFor="contact-subject">Subject *</label>
          <input
            id="contact-subject"
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="How can we help?"
            required
          />
        </div>
      </div>

      <div className={styles.field}>
        <label htmlFor="contact-message">Project or Enquiry Details *</label>
        <textarea
          id="contact-message"
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your goals, timeline, or question..."
          required
        />
      </div>

      {feedback && (
        <div
          role="status"
          className={
            feedback.type === "success" ? styles.alertSuccess : styles.alertError
          }
        >
          {feedback.text}
        </div>
      )}

      <div className={styles.submitRow}>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Sending Enquiry..." : "Send Message"}
        </button>
      </div>
    </form>
  );
}
