"use client";

import { useState, type FormEvent } from "react";
import { OPPORTUNITY_TYPES } from "@/lib/validation";
import styles from "@/app/join-us/join.module.css";
import formStyles from "./Forms.module.css";

interface RoleCardItem {
  title: string;
  icon: string;
  description: string;
}

interface JoinApplicationBoardProps {
  roles: RoleCardItem[];
}

export default function JoinApplicationBoard({ roles }: JoinApplicationBoardProps) {
  const [roleTitle, setRoleTitle] = useState(roles[0]?.title || "Frontend Developer");
  const [opportunityType, setOpportunityType] = useState("Internship");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [collegeOrOrg, setCollegeOrOrg] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [coverNote, setCoverNote] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleSelectRole = (title: string) => {
    setRoleTitle(title);
    setFeedback(null);
    const el = document.getElementById("application-form");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    if (fullName.trim().length < 2) {
      setFeedback({ type: "error", text: "Please enter your full name." });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setFeedback({ type: "error", text: "Please enter a valid email address." });
      return;
    }

    const body = new FormData();
    body.append("fullName", fullName.trim());
    body.append("email", email.trim());
    body.append("phone", phone.trim());
    body.append("collegeOrOrg", collegeOrOrg.trim());
    body.append("portfolioUrl", portfolioUrl.trim());
    body.append("coverNote", coverNote.trim());
    body.append("roleTitle", roleTitle.trim());
    body.append("opportunityType", opportunityType);
    body.append("company_website", honeypot);
    if (resumeFile) {
      body.append("resume", resumeFile);
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/careers/apply", {
        method: "POST",
        body,
      });
      const data = (await res.json()) as { message?: string; error?: string };

      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Unable to submit your application right now.",
        });
      } else {
        setFeedback({
          type: "success",
          text: data.message || "Application submitted successfully!",
        });
        setFullName("");
        setEmail("");
        setPhone("");
        setCollegeOrOrg("");
        setPortfolioUrl("");
        setCoverNote("");
        setResumeFile(null);
      }
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while submitting application. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section id="open-roles" className={styles.rolesSection}>
        <div className="container">
          <div className="text-center" style={{ marginBottom: "2.5rem" }}>
            <h2>Open Roles</h2>
          </div>
          <div className={styles.grid4}>
            {roles.map((role, index) => (
              <div key={index} className={styles.roleCard}>
                <div className={styles.roleIcon} aria-hidden="true">{role.icon}</div>
                <h4>{role.title}</h4>
                <p>{role.description}</p>
                <button
                  type="button"
                  onClick={() => handleSelectRole(role.title)}
                  className={styles.applyLink}
                  style={{ background: "none", border: "none", padding: 0, cursor: "pointer", textAlign: "left" }}
                >
                  Apply →
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="application-form" className={styles.formSection}>
        <div className="container">
          <div className={styles.formContainer}>
            <div className="text-center" style={{ marginBottom: "2rem" }}>
              <h2>Submit Your Application</h2>
              <p>
                Ready to make an impact? Apply directly below or reach our recruitment team at{" "}
                <a
                  href="mailto:hr@strykr.dpdns.org"
                  style={{ color: "var(--color-accent-blue)", fontWeight: 600 }}
                >
                  hr@strykr.dpdns.org
                </a>.
              </p>
            </div>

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

              <div className={formStyles.row2}>
                <div className={formStyles.field}>
                  <label htmlFor="join-role">Role Applying For *</label>
                  <input
                    id="join-role"
                    type="text"
                    value={roleTitle}
                    onChange={(e) => setRoleTitle(e.target.value)}
                    required
                  />
                </div>
                <div className={formStyles.field}>
                  <label htmlFor="join-type">Opportunity Type *</label>
                  <select
                    id="join-type"
                    value={opportunityType}
                    onChange={(e) => setOpportunityType(e.target.value)}
                  >
                    {OPPORTUNITY_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className={formStyles.row2}>
                <div className={formStyles.field}>
                  <label htmlFor="join-name">Full Name *</label>
                  <input
                    id="join-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    required
                  />
                </div>
                <div className={formStyles.field}>
                  <label htmlFor="join-email">Email Address *</label>
                  <input
                    id="join-email"
                    type="email"
                    inputMode="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </div>

              <div className={formStyles.row2}>
                <div className={formStyles.field}>
                  <label htmlFor="join-phone">Phone Number (Optional)</label>
                  <input
                    id="join-phone"
                    type="tel"
                    inputMode="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 ..."
                  />
                </div>
                <div className={formStyles.field}>
                  <label htmlFor="join-org">College / Organization (Optional)</label>
                  <input
                    id="join-org"
                    type="text"
                    value={collegeOrOrg}
                    onChange={(e) => setCollegeOrOrg(e.target.value)}
                    placeholder="College or organization name"
                  />
                </div>
              </div>

              <div className={formStyles.row2}>
                <div className={formStyles.field}>
                  <label htmlFor="join-portfolio">Portfolio / GitHub / LinkedIn</label>
                  <input
                    id="join-portfolio"
                    type="url"
                    inputMode="url"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    placeholder="https://..."
                  />
                </div>
                <div className={formStyles.field}>
                  <label htmlFor="join-resume">Resume / CV (PDF, DOC, DOCX, max 5MB)</label>
                  <input
                    id="join-resume"
                    type="file"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    className={formStyles.fileInput}
                    onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                  />
                  {resumeFile && (
                    <span className={formStyles.helpText}>
                      Selected: {resumeFile.name}
                    </span>
                  )}
                </div>
              </div>

              <div className={formStyles.field}>
                <label htmlFor="join-note">Tell Us About Yourself (Optional)</label>
                <textarea
                  id="join-note"
                  rows={4}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Share your skills, projects, or why you want to join Team Strykr..."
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
                  {submitting ? "Submitting Application..." : "Submit Application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
