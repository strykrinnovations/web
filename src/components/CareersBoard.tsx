"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import type { OpportunityItem } from "@/lib/content";
import { OPPORTUNITY_TYPES } from "@/lib/validation";
import styles from "@/app/careers/careers.module.css";
import formStyles from "./Forms.module.css";

interface CareersBoardProps {
  opportunities: OpportunityItem[];
}

export default function CareersBoard({ opportunities }: CareersBoardProps) {
  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [selectedOpportunityId, setSelectedOpportunityId] = useState<string>(
    opportunities[0]?.id || ""
  );
  const [roleTitle, setRoleTitle] = useState<string>(
    opportunities[0]?.title || ""
  );
  const [opportunityType, setOpportunityType] = useState<string>(
    opportunities[0]?.opportunity_type || "Internship"
  );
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

  const filterTypes = ["All", ...OPPORTUNITY_TYPES];
  const filtered =
    typeFilter === "All"
      ? opportunities
      : opportunities.filter((item) => item.opportunity_type === typeFilter);

  const selectOpening = (job: OpportunityItem) => {
    setSelectedOpportunityId(job.id);
    setRoleTitle(job.title);
    setOpportunityType(job.opportunity_type);
    setFeedback(null);
    const el = document.getElementById("career-application");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  const handleApply = async (event: FormEvent<HTMLFormElement>) => {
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
    if (!roleTitle.trim()) {
      setFeedback({ type: "error", text: "Please choose or enter a role title." });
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
    if (selectedOpportunityId) {
      body.append("opportunityId", selectedOpportunityId);
    }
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
          text: data.error || "Could not submit your application.",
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
      <div className={styles.filterBar} role="tablist" aria-label="Filter open positions">
        {filterTypes.map((type) => (
          <button
            key={type}
            type="button"
            role="tab"
            aria-selected={typeFilter === type}
            onClick={() => setTypeFilter(type)}
            className={`${styles.filterTab} ${
              typeFilter === type ? styles.filterTabActive : ""
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className={styles.emptyBox}>
          <p>
            No {typeFilter.toLowerCase()} positions are listed right now, or submit a general application below.
          </p>
        </div>
      ) : (
        <div className={styles.jobList}>
          {filtered.map((job) => (
            <div key={job.id} className={styles.jobCard}>
              <div className={styles.jobHeader}>
                <h3>{job.title}</h3>
                <span className={styles.badge}>{job.opportunity_type}</span>
              </div>
              {(job.location && !/remote/i.test(job.location)) || job.deadline ? (
                <p className={styles.location}>
                  {job.location && !/remote/i.test(job.location) ? job.location : ""}
                  {job.location && !/remote/i.test(job.location) && job.deadline ? " • " : ""}
                  {job.deadline ? `Apply by ${job.deadline}` : ""}
                </p>
              ) : null}
              <p className={styles.description}>{job.description}</p>
              {job.requirements?.length > 0 && (
                <ul className={styles.reqList}>
                  {job.requirements.map((req, idx) => (
                    <li key={idx}>• {req}</li>
                  ))}
                </ul>
              )}
              {job.responsibilities && job.responsibilities.length > 0 && (
                <ul className={styles.reqList}>
                  {job.responsibilities.map((resp, idx) => (
                    <li key={idx}>✓ {resp}</li>
                  ))}
                </ul>
              )}
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => selectOpening(job)}
              >
                Apply Now
              </button>
            </div>
          ))}
        </div>
      )}

      <div id="career-application" className={styles.applicationSection}>
        <div className="text-center" style={{ marginBottom: "2rem" }}>
          <h2>Submit Your Application</h2>
          <p>
            Apply directly below with your resume, or email{" "}
            <a
              href="mailto:hr@strykr.dpdns.org"
              style={{ color: "var(--color-accent-blue)", fontWeight: 600 }}
            >
              hr@strykr.dpdns.org
            </a>{" "}
            or{" "}
            <Link
              href="/join-us"
              style={{ color: "var(--color-accent-blue)", fontWeight: 600 }}
            >
              visit Join Us →
            </Link>
          </p>
        </div>

        <form className={formStyles.formCard} onSubmit={handleApply} noValidate>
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
              <label htmlFor="apply-role">Role / Position *</label>
              <input
                id="apply-role"
                type="text"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                placeholder="e.g. Frontend Developer Intern"
                required
              />
            </div>
            <div className={formStyles.field}>
              <label htmlFor="apply-type">Opportunity Type *</label>
              <select
                id="apply-type"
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
              <label htmlFor="apply-name">Full Name *</label>
              <input
                id="apply-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                required
              />
            </div>
            <div className={formStyles.field}>
              <label htmlFor="apply-email">Email Address *</label>
              <input
                id="apply-email"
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
              <label htmlFor="apply-phone">Phone Number (Optional)</label>
              <input
                id="apply-phone"
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 ..."
              />
            </div>
            <div className={formStyles.field}>
              <label htmlFor="apply-org">College / Organization (Optional)</label>
              <input
                id="apply-org"
                type="text"
                value={collegeOrOrg}
                onChange={(e) => setCollegeOrOrg(e.target.value)}
                placeholder="University or current organization"
              />
            </div>
          </div>

          <div className={formStyles.row2}>
            <div className={formStyles.field}>
              <label htmlFor="apply-portfolio">Portfolio / GitHub / LinkedIn</label>
              <input
                id="apply-portfolio"
                type="url"
                inputMode="url"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://..."
              />
            </div>
            <div className={formStyles.field}>
              <label htmlFor="apply-resume">Resume / CV (PDF, DOC, DOCX, max 5MB)</label>
              <input
                id="apply-resume"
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
            <label htmlFor="apply-note">Why would you like to join Strykr? (Optional)</label>
            <textarea
              id="apply-note"
              rows={4}
              value={coverNote}
              onChange={(e) => setCoverNote(e.target.value)}
              placeholder="Share relevant projects, skills, or availability..."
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
    </>
  );
}
