"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import styles from "@/app/admin/admin.module.css";
import { TASK_STATUSES } from "@/lib/validation";

interface EmployeeProfile {
  id: string;
  email: string;
  full_name: string;
  role_title: string;
  department: string;
}

interface EmployeeTask {
  id: string;
  title: string;
  description: string;
  instructions?: string | null;
  priority: string;
  status: string;
  deadline?: string | null;
  admin_feedback?: string | null;
  project?: { name: string; slug: string; status: string } | null;
}

interface TaskSubmission {
  id: string;
  task_id: string;
  notes: string;
  file_path?: string | null;
  file_name?: string | null;
  submitted_at: string;
}

interface AnnouncementRow {
  id: string;
  title: string;
  summary: string;
  body: string;
  category: string;
  published_at?: string | null;
  created_at: string;
}

export default function EmployeeDashboard() {
  const [checking, setChecking] = useState(true);
  const [employee, setEmployee] = useState<EmployeeProfile | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  const [tasks, setTasks] = useState<EmployeeTask[]>([]);
  const [submissions, setSubmissions] = useState<TaskSubmission[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementRow[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [activeView, setActiveView] = useState<"tasks" | "announcements" | "profile">("tasks");
  const [panelError, setPanelError] = useState("");
  const [panelNotice, setPanelNotice] = useState("");

  // Deliverable submission state keyed by taskId
  const [submitTaskId, setSubmitTaskId] = useState<string | null>(null);
  const [submitNotes, setSubmitNotes] = useState("");
  const [submitFile, setSubmitFile] = useState<File | null>(null);
  const [submittingWork, setSubmittingWork] = useState(false);

  const fetchDashboard = useCallback(async () => {
    try {
      const res = await fetch("/api/employee/dashboard", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        employee: EmployeeProfile;
        tasks: EmployeeTask[];
        submissions: TaskSubmission[];
        announcements: AnnouncementRow[];
      };
      setEmployee(data.employee);
      setTasks(data.tasks ?? []);
      setSubmissions(data.submissions ?? []);
      setAnnouncements(data.announcements ?? []);
    } catch {
      setPanelError("Unable to load your workspace data.");
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/employee/session", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) return null;
        const data = (await res.json()) as {
          authenticated: boolean;
          employee?: EmployeeProfile;
        };
        return data.authenticated && data.employee ? data.employee : null;
      })
      .catch(() => null)
      .then((resolved) => {
        if (cancelled) return;
        setEmployee(resolved);
        setChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!employee) return;
    let cancelled = false;
    fetch("/api/employee/dashboard", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) return null;
        return (await res.json()) as {
          tasks: EmployeeTask[];
          submissions: TaskSubmission[];
          announcements: AnnouncementRow[];
        };
      })
      .then((data) => {
        if (cancelled || !data) return;
        setTasks(data.tasks ?? []);
        setSubmissions(data.submissions ?? []);
        setAnnouncements(data.announcements ?? []);
      })
      .catch(() => {
        if (!cancelled) setPanelError("Unable to load tasks.");
      });
    return () => {
      cancelled = true;
    };
  }, [employee]);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthError("");
    setSigningIn(true);
    try {
      const res = await fetch("/api/employee/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = (await res.json()) as {
        employee?: EmployeeProfile;
        error?: string;
      };
      if (!res.ok || !data.employee) {
        setAuthError(data.error || "Sign in failed.");
      } else {
        setEmployee(data.employee);
        setPassword("");
      }
    } catch {
      setAuthError("Network error during sign in.");
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setEmployee(null);
    setTasks([]);
    setSubmissions([]);
    setAnnouncements([]);
    window.location.href = "/login";
  };

  const handleStatusChange = async (taskId: string, status: string) => {
    setPanelError("");
    setPanelNotice("");
    const res = await fetch(`/api/employee/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = (await res.json()) as { task?: EmployeeTask; error?: string };
    if (!res.ok || !data.task) {
      setPanelError(data.error || "Could not update task status.");
      return;
    }
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: data.task!.status } : t))
    );
    setPanelNotice("Task progress updated.");
  };

  const handleSubmitDeliverable = async (
    event: FormEvent<HTMLFormElement>,
    taskId: string
  ) => {
    event.preventDefault();
    setPanelError("");
    setPanelNotice("");

    if (submitNotes.trim().length < 3) {
      setPanelError("Please add notes summarizing your completed work.");
      return;
    }

    const body = new FormData();
    body.append("notes", submitNotes.trim());
    if (submitFile) {
      body.append("file", submitFile);
    }

    setSubmittingWork(true);
    try {
      const res = await fetch(`/api/employee/tasks/${taskId}/submit`, {
        method: "POST",
        body,
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setPanelError(data.error || "Failed to submit deliverable.");
      } else {
        setPanelNotice("Deliverable submitted successfully.");
        setSubmitTaskId(null);
        setSubmitNotes("");
        setSubmitFile(null);
        await fetchDashboard();
      }
    } catch {
      setPanelError("Network error while uploading deliverable.");
    } finally {
      setSubmittingWork(false);
    }
  };

  const handleDownloadFile = async (submissionId: string) => {
    setPanelError("");
    const res = await fetch(`/api/employee/submissions/${submissionId}/file`);
    const data = (await res.json()) as { url?: string; error?: string };
    if (!res.ok || !data.url) {
      setPanelError(data.error || "Unable to fetch file link.");
      return;
    }
    window.open(data.url, "_blank", "noopener,noreferrer");
  };

  if (checking) {
    return (
      <div className={styles.adminPage}>
        <div className="container">
          <div className={styles.loginWrap}>
            <p>Checking employee session...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className={styles.adminPage}>
        <div className="container">
          <div className={styles.loginWrap}>
            <h1>Strykr Employee Portal</h1>
            <p>
              Sign in with your Strykr employee account to view assigned tasks, upload deliverables, and check company updates.
            </p>
            <form className={styles.loginForm} onSubmit={handleLogin}>
              <div className={styles.field}>
                <label htmlFor="emp-email">Employee Email</label>
                <input
                  id="emp-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@strykr.dpdns.org"
                  required
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="emp-password">Password</label>
                <input
                  id="emp-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  required
                />
              </div>
              {authError && <div className={styles.errorMsg}>{authError}</div>}
              <button type="submit" className="btn btn-primary" disabled={signingIn}>
                {signingIn ? "Signing In..." : "Sign In"}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const filteredTasks =
    statusFilter === "all"
      ? tasks
      : tasks.filter((task) => task.status === statusFilter);

  const countByStatus = (status: string) =>
    tasks.filter((t) => t.status === status).length;

  return (
    <div className={styles.adminPage}>
      <div className="container">
        <div className={styles.topBar}>
          <div>
            <h1>Employee Workspace</h1>
            <p style={{ fontSize: "0.95rem" }}>
              Welcome back, <strong>{employee.full_name}</strong> ({employee.role_title} • {employee.department})
            </p>
          </div>
          <div className={styles.userMeta}>
            <span>{employee.email}</span>
            <button type="button" className={styles.smallBtn} onClick={handleLogout}>
              Sign Out
            </button>
          </div>
        </div>

        <div className={styles.statsGrid} style={{ marginBottom: "1.5rem" }}>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Pending</div>
            <div className={styles.statValue}>{countByStatus("pending")}</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Ongoing</div>
            <div className={styles.statValue}>{countByStatus("ongoing")}</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Submitted</div>
            <div className={styles.statValue}>{countByStatus("submitted")}</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Completed</div>
            <div className={styles.statValue}>{countByStatus("completed")}</div>
          </div>
        </div>

        <div className={styles.tabBar} role="tablist" aria-label="Employee workspace sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeView === "tasks"}
            className={`${styles.tabBtn} ${activeView === "tasks" ? styles.tabBtnActive : ""}`}
            onClick={() => setActiveView("tasks")}
          >
            Assigned Tasks ({tasks.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeView === "announcements"}
            className={`${styles.tabBtn} ${activeView === "announcements" ? styles.tabBtnActive : ""}`}
            onClick={() => setActiveView("announcements")}
          >
            Announcements ({announcements.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeView === "profile"}
            className={`${styles.tabBtn} ${activeView === "profile" ? styles.tabBtnActive : ""}`}
            onClick={() => setActiveView("profile")}
          >
            My Profile
          </button>
        </div>

        {panelError && (
          <div className={styles.errorMsg} style={{ marginBottom: "1.25rem" }}>
            {panelError}
          </div>
        )}
        {panelNotice && (
          <div className={styles.noticeMsg} style={{ marginBottom: "1.25rem" }}>
            {panelNotice}
          </div>
        )}

        {activeView === "tasks" && (
          <div className={styles.panel}>
            <div className={styles.toolbarRow}>
              <h2 style={{ marginBottom: 0 }}>My Assigned Tasks</h2>
              <select
                aria-label="Filter tasks by status"
                className={styles.inlineSelect}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Statuses</option>
                {TASK_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {filteredTasks.length === 0 ? (
              <p>No tasks match the selected filter.</p>
            ) : (
              <div className={styles.recordList}>
                {filteredTasks.map((task) => {
                  const taskSubs = submissions.filter((s) => s.task_id === task.id);
                  const isOpen = submitTaskId === task.id;
                  return (
                    <div key={task.id} className={styles.recordCard}>
                      <div className={styles.recordHeader}>
                        <span className={styles.recordTitle}>{task.title}</span>
                        <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
                          <span className={styles.pill}>Priority: {task.priority}</span>
                          <span className={styles.pill}>{task.status}</span>
                        </div>
                      </div>

                      <div className={styles.recordMeta}>
                        {task.project && (
                          <>
                            Project:{" "}
                            <Link
                              href={`/products/${task.project.slug}`}
                              style={{ color: "var(--color-accent-blue)", fontWeight: 600 }}
                            >
                              {task.project.name}
                            </Link>{" "}
                            •{" "}
                          </>
                        )}
                        Deadline: {task.deadline || "No deadline set"}
                      </div>

                      <div className={styles.recordBody}>{task.description}</div>

                      {task.instructions && (
                        <div className={styles.recordMeta}>
                          <strong>Instructions:</strong> {task.instructions}
                        </div>
                      )}

                      {task.admin_feedback && (
                        <div className={styles.noticeMsg}>
                          <strong>Admin Feedback:</strong> {task.admin_feedback}
                        </div>
                      )}

                      <div className={styles.recordActions}>
                        <select
                          aria-label={`Progress status for ${task.title}`}
                          className={styles.inlineSelect}
                          value={task.status}
                          onChange={(e) => handleStatusChange(task.id, e.target.value)}
                        >
                          {TASK_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              Status: {s}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className={styles.smallBtn}
                          onClick={() => {
                            setSubmitTaskId(isOpen ? null : task.id);
                            setSubmitNotes("");
                            setSubmitFile(null);
                          }}
                        >
                          {isOpen ? "Cancel Submission" : "Submit Work / Upload Deliverable"}
                        </button>
                      </div>

                      {isOpen && (
                        <form
                          className={styles.subForm}
                          onSubmit={(e) => handleSubmitDeliverable(e, task.id)}
                        >
                          <div className={styles.field}>
                            <label htmlFor={`notes-${task.id}`}>Work Summary / Notes *</label>
                            <textarea
                              id={`notes-${task.id}`}
                              value={submitNotes}
                              onChange={(e) => setSubmitNotes(e.target.value)}
                              placeholder="Describe completed work, links, or test notes..."
                              required
                            />
                          </div>
                          <div className={styles.field}>
                            <label htmlFor={`file-${task.id}`}>
                              Deliverable File (Optional, max 10MB: PDF, DOC, DOCX, ZIP, MD, TXT, PNG, JPG)
                            </label>
                            <input
                              id={`file-${task.id}`}
                              type="file"
                              onChange={(e) => setSubmitFile(e.target.files?.[0] || null)}
                            />
                          </div>
                          <div>
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={submittingWork}
                            >
                              {submittingWork ? "Submitting..." : "Submit Assignment"}
                            </button>
                          </div>
                        </form>
                      )}

                      {taskSubs.length > 0 && (
                        <div className={styles.subHistory}>
                          <strong>Submission History ({taskSubs.length})</strong>
                          {taskSubs.map((sub) => (
                            <div key={sub.id} className={styles.subItem}>
                              <div className={styles.recordMeta}>
                                Submitted {new Date(sub.submitted_at).toLocaleString()}
                              </div>
                              <div className={styles.recordBody}>{sub.notes}</div>
                              {sub.file_path && (
                                <button
                                  type="button"
                                  className={styles.smallBtn}
                                  onClick={() => handleDownloadFile(sub.id)}
                                >
                                  Download {sub.file_name || "Deliverable"}
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeView === "announcements" && (
          <div className={styles.panel}>
            <h2>Company Announcements &amp; Work Updates</h2>
            {announcements.length === 0 ? (
              <p>No company updates published yet.</p>
            ) : (
              <div className={styles.recordList}>
                {announcements.map((ann) => (
                  <div key={ann.id} className={styles.recordCard}>
                    <div className={styles.recordHeader}>
                      <span className={styles.recordTitle}>{ann.title}</span>
                      <span className={styles.pill}>{ann.category}</span>
                    </div>
                    <div className={styles.recordMeta}>
                      {new Date(ann.published_at || ann.created_at).toLocaleDateString()}
                    </div>
                    <div className={styles.recordBody}>
                      <strong>{ann.summary}</strong>
                      <p style={{ marginTop: "0.4rem", whiteSpace: "pre-line" }}>{ann.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeView === "profile" && (
          <div className={styles.panel}>
            <h2>My Employee Profile</h2>
            <div className={styles.recordCard}>
              <div><strong>Full Name:</strong> {employee.full_name}</div>
              <div><strong>Email:</strong> {employee.email}</div>
              <div><strong>Role Title:</strong> {employee.role_title}</div>
              <div><strong>Department:</strong> {employee.department}</div>
              <div><strong>Employee ID:</strong> {employee.id}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
