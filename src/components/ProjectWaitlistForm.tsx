"use client";

import { useState, type FormEvent } from "react";
import type { ProjectItem } from "@/lib/content";
import formStyles from "./Forms.module.css";

interface ProjectWaitlistFormProps {
  projects?: ProjectItem[];
  fixedProject?: { id: string; name: string };
}

export default function ProjectWaitlistForm({
  projects = [],
  fixedProject,
}: ProjectWaitlistFormProps) {
  const defaultProject = fixedProject
    ? fixedProject
    : projects[0]
      ? { id: projects[0].id, name: projects[0].name }
      : { id: "", name: "" };

  const [selectedName, setSelectedName] = useState(defaultProject.name);
  const [selectedId, setSelectedId] = useState(
    defaultProject.id.startsWith("fallback-") ? "" : defaultProject.id
  );
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [useCase, setUseCase] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleProjectChange = (name: string) => {
    setSelectedName(name);
    const match = projects.find((p) => p.name === name);
    setSelectedId(match && !match.id.startsWith("fallback-") ? match.id : "");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    if (!selectedName.trim()) {
      setFeedback({ type: "error", text: "Please select a project." });
      return;
    }
    if (fullName.trim().length < 2) {
      setFeedback({ type: "error", text: "Please enter your full name." });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setFeedback({ type: "error", text: "Please enter a valid email address." });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/project-waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: selectedId,
          projectName: selectedName.trim(),
          fullName: fullName.trim(),
          email: email.trim(),
          organization: organization.trim(),
          useCase: useCase.trim(),
          company_website: honeypot,
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };

      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Unable to join waitlist right now.",
        });
      } else {
        setFeedback({
          type: "success",
          text: data.message || "You have been added to the waitlist!",
        });
        setFullName("");
        setEmail("");
        setOrganization("");
        setUseCase("");
      }
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while submitting waitlist registration.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className={formStyles.formCard} onSubmit={handleSubmit} noValidate>
      <input
        type="text"
        name="company_website"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className={formStyles.honeypot}
      />

      {!fixedProject && projects.length > 0 && (
        <div className={formStyles.field}>
          <label htmlFor="pw-project">Select Project *</label>
          <select
            id="pw-project"
            value={selectedName}
            onChange={(e) => handleProjectChange(e.target.value)}
          >
            {projects.map((project) => (
              <option key={project.id} value={project.name}>
                {project.name} ({project.status})
              </option>
            ))}
          </select>
        </div>
      )}

      <div className={formStyles.row2}>
        <div className={formStyles.field}>
          <label htmlFor="pw-name">Full Name *</label>
          <input
            id="pw-name"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            required
          />
        </div>
        <div className={formStyles.field}>
          <label htmlFor="pw-email">Email Address *</label>
          <input
            id="pw-email"
            type="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            required
          />
        </div>
      </div>

      <div className={formStyles.field}>
        <label htmlFor="pw-org">Organization / Role (Optional)</label>
        <input
          id="pw-org"
          type="text"
          value={organization}
          onChange={(e) => setOrganization(e.target.value)}
          placeholder="Startup, company, or role"
        />
      </div>

      <div className={formStyles.field}>
        <label htmlFor="pw-usecase">How do you plan to use this product? (Optional)</label>
        <textarea
          id="pw-usecase"
          rows={3}
          value={useCase}
          onChange={(e) => setUseCase(e.target.value)}
          placeholder="Tell us about your workflow or requirements..."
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
          {submitting
            ? "Registering..."
            : fixedProject
              ? `Join ${fixedProject.name} Waitlist`
              : "Join Project Waitlist"}
        </button>
      </div>
    </form>
  );
}
