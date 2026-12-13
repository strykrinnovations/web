"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import styles from "@/app/admin/admin.module.css";
import {
  APPLICATION_STATUSES,
  ENQUIRY_STATUSES,
  NEWSLETTER_STATUSES,
  OPPORTUNITY_STATUSES,
  OPPORTUNITY_TYPES,
  PROJECT_CATEGORIES,
  PROJECT_WAITLIST_STATUSES,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from "@/lib/validation";

type TabKey =
  | "overview"
  | "enquiries"
  | "applications"
  | "projects"
  | "blog_posts"
  | "announcements"
  | "opportunities"
  | "project_waitlist"
  | "waitlist"
  | "employees"
  | "employee_tasks"
  | "services"
  | "events";

interface AdminUser {
  id: string;
  email?: string;
}

type RecordRow = Record<string, unknown> & { id: string };

interface OverviewData {
  counts: Record<string, number>;
  pendingTasksCount: number;
  recentEnquiries: RecordRow[];
  recentApplications: RecordRow[];
  schemaReady: boolean;
  missingTables: string[];
  hasResumesBucket: boolean;
  hasDeliverablesBucket: boolean;
}

const TABS: Array<{ key: TabKey; label: string }> = [
  { key: "overview", label: "Overview" },
  { key: "enquiries", label: "Enquiries" },
  { key: "projects", label: "Projects" },
  { key: "opportunities", label: "Hiring" },
  { key: "applications", label: "Applications" },
  { key: "blog_posts", label: "Blog" },
  { key: "announcements", label: "Updates" },
  { key: "project_waitlist", label: "Project Waitlist" },
  { key: "waitlist", label: "Newsletter" },
  { key: "employees", label: "Employees" },
  { key: "employee_tasks", label: "Tasks & Work" },
  { key: "services", label: "Services" },
  { key: "events", label: "Events" },
];

const CREATABLE_TABS = new Set<TabKey>([
  "projects",
  "services",
  "opportunities",
  "events",
  "blog_posts",
  "announcements",
  "employees",
  "employee_tasks",
]);

function arrayToInput(value: unknown): string {
  return Array.isArray(value) ? value.join(", ") : String(value || "");
}

export default function AdminDashboard() {
  const [checkingSession, setCheckingSession] = useState(true);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [items, setItems] = useState<RecordRow[]>([]);
  const [employeesList, setEmployeesList] = useState<RecordRow[]>([]);
  const [projectsList, setProjectsList] = useState<RecordRow[]>([]);
  const [submissionsList, setSubmissionsList] = useState<RecordRow[]>([]);
  const [loadingTab, setLoadingTab] = useState(false);
  const [tabError, setTabError] = useState("");
  const [tabNotice, setTabNotice] = useState("");

  // Search, filter & sort
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  // Create/Edit form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formState, setFormState] = useState<Record<string, string>>({});
  const [savingItem, setSavingItem] = useState(false);
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});

  const loadTabData = useCallback(async (tab: TabKey) => {
    setLoadingTab(true);
    setTabError("");
    try {
      if (tab === "overview") {
        const res = await fetch("/api/admin/overview", { cache: "no-store" });
        const data = (await res.json()) as OverviewData & { error?: string };
        if (!res.ok) {
          setTabError(data.error || "Unable to load overview.");
        } else {
          setOverview(data);
        }
      } else {
        const res = await fetch(`/api/admin/${tab}`, { cache: "no-store" });
        const data = (await res.json()) as { items?: RecordRow[]; error?: string };
        if (!res.ok) {
          setTabError(data.error || `Unable to load ${tab}.`);
        } else {
          setItems(data.items ?? []);
          if (data.error) setTabError(data.error);
        }

        if (tab === "employee_tasks") {
          const [empRes, projRes, subRes] = await Promise.all([
            fetch("/api/admin/employees", { cache: "no-store" }),
            fetch("/api/admin/projects", { cache: "no-store" }),
            fetch("/api/admin/task_submissions", { cache: "no-store" }),
          ]);
          const [empData, projData, subData] = await Promise.all([
            empRes.json(),
            projRes.json(),
            subRes.json(),
          ]);
          setEmployeesList(empData.items ?? []);
          setProjectsList(projData.items ?? []);
          setSubmissionsList(subData.items ?? []);
        }
      }
    } catch {
      setTabError("Network error while loading admin data.");
    } finally {
      setLoadingTab(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/session", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) return null;
        const data = (await res.json()) as { authenticated: boolean; user?: AdminUser };
        return data.authenticated && data.user ? data.user : null;
      })
      .catch(() => null)
      .then((resolvedUser) => {
        if (!cancelled) {
          setUser(resolvedUser);
          setCheckingSession(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const url =
      activeTab === "overview" ? "/api/admin/overview" : `/api/admin/${activeTab}`;

    Promise.all([
      fetch(url, { cache: "no-store" }).then(async (r) => ({
        ok: r.ok,
        data: (await r.json()) as Record<string, unknown>,
      })),
      activeTab === "employee_tasks"
        ? Promise.all([
            fetch("/api/admin/employees", { cache: "no-store" }).then((r) => r.json()),
            fetch("/api/admin/projects", { cache: "no-store" }).then((r) => r.json()),
            fetch("/api/admin/task_submissions", { cache: "no-store" }).then((r) => r.json()),
          ])
        : Promise.resolve(null),
    ])
      .catch(() => null)
      .then((result) => {
        if (cancelled || !result) return;
        const [main, extra] = result;
        if (!main.ok) {
          setTabError(String(main.data.error || `Unable to load ${activeTab}.`));
        } else if (activeTab === "overview") {
          setOverview(main.data as unknown as OverviewData);
          setTabError("");
        } else {
          setItems((main.data.items as RecordRow[]) ?? []);
          setTabError(main.data.error ? String(main.data.error) : "");
        }
        if (extra) {
          setEmployeesList(extra[0].items ?? []);
          setProjectsList(extra[1].items ?? []);
          setSubmissionsList(extra[2].items ?? []);
        }
        setLoadingTab(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user, activeTab]);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthError("");
    setSigningIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = (await res.json()) as { user?: AdminUser; error?: string };
      if (!res.ok || !data.user) {
        setAuthError(data.error || "Sign in failed.");
      } else {
        setUser(data.user);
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
    setUser(null);
    setOverview(null);
    setItems([]);
    window.location.href = "/login";
  };

  const handleUpdateRecord = async (
    resource: TabKey,
    id: string,
    payload: Record<string, unknown>
  ) => {
    setTabError("");
    setTabNotice("");
    const res = await fetch(`/api/admin/${resource}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { item?: RecordRow; error?: string };
    if (!res.ok) {
      setTabError(data.error || "Failed to update item.");
      return;
    }
    setItems((prev) =>
      prev.map((row) => (row.id === id && data.item ? data.item : row))
    );
    setTabNotice("Changes saved.");
  };

  const handleDeleteRecord = async (resource: TabKey, id: string) => {
    setTabError("");
    setTabNotice("");
    const res = await fetch(`/api/admin/${resource}/${id}`, { method: "DELETE" });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setTabError(data.error || "Failed to delete item.");
      return;
    }
    setItems((prev) => prev.filter((row) => row.id !== id));
    setTabNotice("Record deleted.");
  };

  const handleSignedDownload = async (endpoint: string) => {
    setTabError("");
    const res = await fetch(endpoint);
    const data = (await res.json()) as { url?: string; error?: string };
    if (!res.ok || !data.url) {
      setTabError(data.error || "Unable to fetch file link.");
      return;
    }
    window.open(data.url, "_blank", "noopener,noreferrer");
  };

  const startEditing = (item: RecordRow) => {
    setEditingId(item.id);
    setTabError("");
    setTabNotice("");
    if (activeTab === "projects") {
      setFormState({
        name: String(item.name || ""),
        slug: String(item.slug || ""),
        category: String(item.category || "Ongoing"),
        status: String(item.status || ""),
        progress_percent: String(item.progress_percent ?? 0),
        tech_stack: arrayToInput(item.tech_stack),
        features: arrayToInput(item.features),
        objectives: arrayToInput(item.objectives),
        image_url: String(item.image_url || ""),
        demo_url: String(item.demo_url || ""),
        documentation_url: String(item.documentation_url || ""),
        repo_url: String(item.repo_url || ""),
        documentation_notes: String(item.documentation_notes || ""),
        overview: String(item.overview || ""),
        description: String(item.description || ""),
      });
    } else if (activeTab === "blog_posts") {
      setFormState({
        title: String(item.title || ""),
        slug: String(item.slug || ""),
        category: String(item.category || ""),
        read_time: String(item.read_time || ""),
        cover_image_url: String(item.cover_image_url || ""),
        excerpt: String(item.excerpt || ""),
        content: String(item.content || ""),
      });
    } else if (activeTab === "announcements") {
      setFormState({
        title: String(item.title || ""),
        category: String(item.category || ""),
        summary: String(item.summary || ""),
        body: String(item.body || ""),
      });
    } else if (activeTab === "opportunities") {
      setFormState({
        title: String(item.title || ""),
        opportunity_type: String(item.opportunity_type || "Internship"),
        status: String(item.status || "Open"),
        location: String(item.location || "Remote"),
        deadline: item.deadline ? String(item.deadline).slice(0, 10) : "",
        requirements: arrayToInput(item.requirements),
        responsibilities: arrayToInput(item.responsibilities),
        description: String(item.description || ""),
      });
    } else if (activeTab === "services") {
      setFormState({
        title: String(item.title || ""),
        icon: String(item.icon || "⚡"),
        pricing_note: String(item.pricing_note || ""),
        features: arrayToInput(item.features),
        description: String(item.description || ""),
      });
    } else if (activeTab === "events") {
      setFormState({
        title: String(item.title || ""),
        event_type: String(item.event_type || ""),
        event_date: item.event_date ? String(item.event_date).slice(0, 10) : "",
        location: String(item.location || ""),
        registration_url: String(item.registration_url || ""),
        description: String(item.description || ""),
      });
    } else if (activeTab === "employees") {
      setFormState({
        full_name: String(item.full_name || ""),
        email: String(item.email || ""),
        role_title: String(item.role_title || ""),
        department: String(item.department || ""),
      });
    } else if (activeTab === "employee_tasks") {
      setFormState({
        employee_id: String(item.employee_id || ""),
        project_id: String(item.project_id || ""),
        title: String(item.title || ""),
        priority: String(item.priority || "medium"),
        status: String(item.status || "pending"),
        deadline: item.deadline ? String(item.deadline).slice(0, 10) : "",
        instructions: String(item.instructions || ""),
        description: String(item.description || ""),
        admin_feedback: String(item.admin_feedback || ""),
      });
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSaveForm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!CREATABLE_TABS.has(activeTab)) return;

    setSavingItem(true);
    setTabError("");
    setTabNotice("");

    try {
      const payload: Record<string, unknown> = { ...formState };
      if (!editingId) {
        payload.is_published = true;
        payload.is_active = true;
      }

      const endpoint = editingId
        ? `/api/admin/${activeTab}/${editingId}`
        : `/api/admin/${activeTab}`;
      const res = await fetch(endpoint, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setTabError(data.error || "Could not save entry.");
      } else {
        setFormState({});
        setEditingId(null);
        setTabNotice(editingId ? "Updated successfully." : "Created successfully.");
        await loadTabData(activeTab);
      }
    } catch {
      setTabError("Network error while saving entry.");
    } finally {
      setSavingItem(false);
    }
  };

  const filteredItems = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const filtered = items.filter((item) => {
      if (statusFilter !== "all") {
        const itemStatus = String(
          item.status || item.category || item.priority || ""
        ).toLowerCase();
        if (itemStatus !== statusFilter.toLowerCase()) return false;
      }
      if (!query) return true;
      return JSON.stringify(item).toLowerCase().includes(query);
    });

    if (sortOrder === "oldest") {
      return [...filtered].reverse();
    }
    return filtered;
  }, [items, searchTerm, statusFilter, sortOrder]);

  const filterOptions = useMemo(() => {
    if (activeTab === "enquiries") return [...ENQUIRY_STATUSES];
    if (activeTab === "applications") return [...APPLICATION_STATUSES];
    if (activeTab === "projects") return [...PROJECT_CATEGORIES];
    if (activeTab === "opportunities") return [...OPPORTUNITY_STATUSES];
    if (activeTab === "project_waitlist") return [...PROJECT_WAITLIST_STATUSES];
    if (activeTab === "waitlist") return [...NEWSLETTER_STATUSES];
    if (activeTab === "employee_tasks") return [...TASK_STATUSES];
    return [];
  }, [activeTab]);

  if (checkingSession) {
    return (
      <div className={styles.adminPage}>
        <div className="container">
          <div className={styles.loginWrap}>
            <p>Checking admin session...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className={styles.adminPage}>
        <div className="container">
          <div className={styles.loginWrap}>
            <h1>Strykr Admin Sign In</h1>
            <p>
              Sign in with your authorized administrator Supabase Auth account to manage company records, employees, tasks, projects, blog, and enquiries.
            </p>
            <form className={styles.loginForm} onSubmit={handleLogin}>
              <div className={styles.field}>
                <label htmlFor="admin-email">Admin Email</label>
                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="admin-password">Password</label>
                <input
                  id="admin-password"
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

  const employeeNameMap = new Map(
    employeesList.map((e) => [e.id, `${String(e.full_name)} (${String(e.email)})`])
  );

  return (
    <div className={styles.adminPage}>
      <div className="container">
        <div className={styles.topBar}>
          <div>
            <h1>Strykr Innovations Admin</h1>
          </div>
          <div className={styles.userMeta}>
            <span>Signed in as <strong>{user.email}</strong></span>
            <button type="button" className={styles.smallBtn} onClick={handleLogout}>
              Sign Out
            </button>
          </div>
        </div>

        {overview && !overview.schemaReady && (
          <div className={styles.warningBanner}>
            <strong>Database update required:</strong> Run{" "}
            <code>supabase/schema.sql</code> in your Supabase SQL Editor. Missing tables:{" "}
            {overview.missingTables.join(", ")}
            {!overview.hasResumesBucket && " • missing bucket: resumes"}
            {!overview.hasDeliverablesBucket && " • missing bucket: deliverables"}.
          </div>
        )}

        <div className={styles.tabBar} role="tablist" aria-label="Admin sections">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.key}
              onClick={() => {
                setLoadingTab(true);
                setTabError("");
                setTabNotice("");
                setFormState({});
                setEditingId(null);
                setSearchTerm("");
                setStatusFilter("all");
                setActiveTab(tab.key);
              }}
              className={`${styles.tabBtn} ${
                activeTab === tab.key ? styles.tabBtnActive : ""
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {tabError && (
          <div className={styles.errorMsg} style={{ marginBottom: "1.25rem" }}>
            {tabError}
          </div>
        )}
        {tabNotice && (
          <div className={styles.noticeMsg} style={{ marginBottom: "1.25rem" }}>
            {tabNotice}
          </div>
        )}

        {loadingTab ? (
          <div className={styles.panel}>
            <p>Loading {activeTab}...</p>
          </div>
        ) : activeTab === "overview" && overview ? (
          <div className={styles.sectionGrid}>
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <div className={styles.statLabel}>Enquiries</div>
                <div className={styles.statValue}>{overview.counts.enquiries ?? 0}</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statLabel}>Projects</div>
                <div className={styles.statValue}>{overview.counts.projects ?? 0}</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statLabel}>Employees</div>
                <div className={styles.statValue}>{overview.counts.employees ?? 0}</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statLabel}>Open Tasks</div>
                <div className={styles.statValue}>{overview.pendingTasksCount ?? 0}</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statLabel}>Applications</div>
                <div className={styles.statValue}>{overview.counts.applications ?? 0}</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statLabel}>Newsletter</div>
                <div className={styles.statValue}>{overview.counts.waitlist_subscribers ?? 0}</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statLabel}>Project Waitlist</div>
                <div className={styles.statValue}>{overview.counts.project_waitlist ?? 0}</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statLabel}>Blog &amp; Updates</div>
                <div className={styles.statValue}>
                  {(overview.counts.blog_posts ?? 0) + (overview.counts.announcements ?? 0)}
                </div>
              </div>
            </div>

            <div className={styles.panel}>
              <h2>Recent Enquiries</h2>
              {overview.recentEnquiries.length === 0 ? (
                <p>No enquiries submitted yet.</p>
              ) : (
                <div className={styles.recordList}>
                  {overview.recentEnquiries.map((e) => (
                    <div key={e.id} className={styles.recordCard}>
                      <div className={styles.recordHeader}>
                        <span className={styles.recordTitle}>{String(e.subject)}</span>
                        <span className={styles.pill}>{String(e.status)}</span>
                      </div>
                      <div className={styles.recordMeta}>
                        {String(e.name)} ({String(e.email)}) • {String(e.category)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className={styles.panel}>
              <h2>Recent Hiring Applications</h2>
              {overview.recentApplications.length === 0 ? (
                <p>No applications submitted yet.</p>
              ) : (
                <div className={styles.recordList}>
                  {overview.recentApplications.map((a) => (
                    <div key={a.id} className={styles.recordCard}>
                      <div className={styles.recordHeader}>
                        <span className={styles.recordTitle}>{String(a.full_name)}</span>
                        <span className={styles.pill}>{String(a.status)}</span>
                      </div>
                      <div className={styles.recordMeta}>Role: {String(a.role_title)}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className={styles.sectionGrid}>
            {CREATABLE_TABS.has(activeTab) && (
              <div className={styles.panel}>
                <div className={styles.toolbarRow}>
                  <h2 style={{ marginBottom: 0 }}>
                    {editingId ? "Edit Entry" : "Add New Entry"}
                  </h2>
                  {editingId && (
                    <button
                      type="button"
                      className={styles.smallBtn}
                      onClick={() => {
                        setEditingId(null);
                        setFormState({});
                      }}
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <form className={styles.formGrid} onSubmit={handleSaveForm}>
                  {activeTab === "projects" && (
                    <>
                      <div className={styles.field}>
                        <label>Project Name *</label>
                        <input
                          required
                          value={formState.name || ""}
                          onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                        />
                      </div>
                      <div className={styles.field}>
                        <label>URL Slug (optional)</label>
                        <input
                          placeholder="auto-generated if empty"
                          value={formState.slug || ""}
                          onChange={(e) => setFormState({ ...formState, slug: e.target.value })}
                        />
                      </div>
                      <div className={styles.field}>
                        <label>Category</label>
                        <select
                          value={formState.category || "Ongoing"}
                          onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                        >
                          {PROJECT_CATEGORIES.map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>
                      <div className={styles.field}>
                        <label>Status Label</label>
                        <input
                          placeholder="In Development / Coming Soon / Live"
                          value={formState.status || ""}
                          onChange={(e) => setFormState({ ...formState, status: e.target.value })}
                        />
                      </div>
                      <div className={styles.field}>
                        <label>Progress % (0-100)</label>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={formState.progress_percent ?? "0"}
                          onChange={(e) =>
                            setFormState({ ...formState, progress_percent: e.target.value })
                          }
                        />
                      </div>
                      <div className={styles.field}>
                        <label>Tech Stack (comma separated)</label>
                        <input
                          placeholder="Next.js, Supabase, AI"
                          value={formState.tech_stack || ""}
                          onChange={(e) => setFormState({ ...formState, tech_stack: e.target.value })}
                        />
                      </div>
                      <div className={styles.field}>
                        <label>Image URL</label>
                        <input
                          type="url"
                          placeholder="https://..."
                          value={formState.image_url || ""}
                          onChange={(e) => setFormState({ ...formState, image_url: e.target.value })}
                        />
                      </div>
                      <div className={styles.field}>
                        <label>Live Demo URL</label>
                        <input
                          type="url"
                          placeholder="https://..."
                          value={formState.demo_url || ""}
                          onChange={(e) => setFormState({ ...formState, demo_url: e.target.value })}
                        />
                      </div>
                      <div className={styles.field}>
                        <label>Documentation URL</label>
                        <input
                          type="url"
                          placeholder="https://..."
                          value={formState.documentation_url || ""}
                          onChange={(e) =>
                            setFormState({ ...formState, documentation_url: e.target.value })
                          }
                        />
                      </div>
                      <div className={styles.field}>
                        <label>Repository URL</label>
                        <input
                          type="url"
                          placeholder="https://..."
                          value={formState.repo_url || ""}
                          onChange={(e) => setFormState({ ...formState, repo_url: e.target.value })}
                        />
                      </div>
                      <div className={`${styles.field} ${styles.fieldFull}`}>
                        <label>Features (comma separated)</label>
                        <input
                          value={formState.features || ""}
                          onChange={(e) => setFormState({ ...formState, features: e.target.value })}
                        />
                      </div>
                      <div className={`${styles.field} ${styles.fieldFull}`}>
                        <label>Objectives (comma separated)</label>
                        <input
                          value={formState.objectives || ""}
                          onChange={(e) => setFormState({ ...formState, objectives: e.target.value })}
                        />
                      </div>
                      <div className={`${styles.field} ${styles.fieldFull}`}>
                        <label>Short Summary Description *</label>
                        <textarea
                          required
                          value={formState.description || ""}
                          onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                        />
                      </div>
                      <div className={`${styles.field} ${styles.fieldFull}`}>
                        <label>Detailed Overview</label>
                        <textarea
                          value={formState.overview || ""}
                          onChange={(e) => setFormState({ ...formState, overview: e.target.value })}
                        />
                      </div>
                      <div className={`${styles.field} ${styles.fieldFull}`}>
                        <label>Documentation Notes</label>
                        <textarea
                          value={formState.documentation_notes || ""}
                          onChange={(e) =>
                            setFormState({ ...formState, documentation_notes: e.target.value })
                          }
                        />
                      </div>
                    </>
                  )}

                  {activeTab === "blog_posts" && (
                    <>
                      <div className={styles.field}>
                        <label>Post Title *</label>
                        <input
                          required
                          value={formState.title || ""}
                          onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                        />
                      </div>
                      <div className={styles.field}>
                        <label>Category</label>
                        <input
                          placeholder="Artificial Intelligence / Engineering"
                          value={formState.category || ""}
                          onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                        />
                      </div>
                      <div className={styles.field}>
                        <label>Read Time</label>
                        <input
                          placeholder="5 min read"
                          value={formState.read_time || ""}
                          onChange={(e) => setFormState({ ...formState, read_time: e.target.value })}
                        />
                      </div>
                      <div className={styles.field}>
                        <label>Cover Image URL (Optional)</label>
                        <input
                          type="url"
                          placeholder="https://..."
                          value={formState.cover_image_url || ""}
                          onChange={(e) =>
                            setFormState({ ...formState, cover_image_url: e.target.value })
                          }
                        />
                      </div>
                      <div className={`${styles.field} ${styles.fieldFull}`}>
                        <label>Excerpt / Short Description *</label>
                        <textarea
                          required
                          value={formState.excerpt || ""}
                          onChange={(e) => setFormState({ ...formState, excerpt: e.target.value })}
                        />
                      </div>
                      <div className={`${styles.field} ${styles.fieldFull}`}>
                        <label>Full Article Content *</label>
                        <textarea
                          required
                          style={{ minHeight: "150px" }}
                          value={formState.content || ""}
                          onChange={(e) => setFormState({ ...formState, content: e.target.value })}
                        />
                      </div>
                    </>
                  )}

                  {activeTab === "announcements" && (
                    <>
                      <div className={styles.field}>
                        <label>Update Title *</label>
                        <input
                          required
                          value={formState.title || ""}
                          onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                        />
                      </div>
                      <div className={styles.field}>
                        <label>Category</label>
                        <input
                          placeholder="Update / Product Launch / Notice"
                          value={formState.category || ""}
                          onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                        />
                      </div>
                      <div className={`${styles.field} ${styles.fieldFull}`}>
                        <label>Summary *</label>
                        <input
                          required
                          value={formState.summary || ""}
                          onChange={(e) => setFormState({ ...formState, summary: e.target.value })}
                        />
                      </div>
                      <div className={`${styles.field} ${styles.fieldFull}`}>
                        <label>Full Announcement Details *</label>
                        <textarea
                          required
                          value={formState.body || ""}
                          onChange={(e) => setFormState({ ...formState, body: e.target.value })}
                        />
                      </div>
                    </>
                  )}

                  {activeTab === "opportunities" && (
                    <>
                      <div className={styles.field}>
                        <label>Role Title *</label>
                        <input
                          required
                          value={formState.title || ""}
                          onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                        />
                      </div>
                      <div className={styles.field}>
                        <label>Opportunity Type</label>
                        <select
                          value={formState.opportunity_type || "Internship"}
                          onChange={(e) =>
                            setFormState({ ...formState, opportunity_type: e.target.value })
                          }
                        >
                          {OPPORTUNITY_TYPES.map((t) => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                      </div>
                      <div className={styles.field}>
                        <label>Hiring Status</label>
                        <select
                          value={formState.status || "Open"}
                          onChange={(e) => setFormState({ ...formState, status: e.target.value })}
                        >
                          {OPPORTUNITY_STATUSES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                      <div className={styles.field}>
                        <label>Location</label>
                        <input
                          placeholder="Remote"
                          value={formState.location || ""}
                          onChange={(e) => setFormState({ ...formState, location: e.target.value })}
                        />
                      </div>
                      <div className={styles.field}>
                        <label>Application Deadline</label>
                        <input
                          type="date"
                          value={formState.deadline || ""}
                          onChange={(e) => setFormState({ ...formState, deadline: e.target.value })}
                        />
                      </div>
                      <div className={styles.field}>
                        <label>Requirements (comma separated)</label>
                        <input
                          value={formState.requirements || ""}
                          onChange={(e) => setFormState({ ...formState, requirements: e.target.value })}
                        />
                      </div>
                      <div className={`${styles.field} ${styles.fieldFull}`}>
                        <label>Responsibilities (comma separated)</label>
                        <input
                          value={formState.responsibilities || ""}
                          onChange={(e) =>
                            setFormState({ ...formState, responsibilities: e.target.value })
                          }
                        />
                      </div>
                      <div className={`${styles.field} ${styles.fieldFull}`}>
                        <label>Description *</label>
                        <textarea
                          required
                          value={formState.description || ""}
                          onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                        />
                      </div>
                    </>
                  )}

                  {activeTab === "employees" && (
                    <>
                      <div className={styles.field}>
                        <label>Full Name *</label>
                        <input
                          required
                          value={formState.full_name || ""}
                          onChange={(e) => setFormState({ ...formState, full_name: e.target.value })}
                        />
                      </div>
                      <div className={styles.field}>
                        <label>Work Email *</label>
                        <input
                          type="email"
                          required
                          value={formState.email || ""}
                          onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                        />
                      </div>
                      <div className={styles.field}>
                        <label>Role Title</label>
                        <input
                          placeholder="AI Engineer / Frontend Developer"
                          value={formState.role_title || ""}
                          onChange={(e) => setFormState({ ...formState, role_title: e.target.value })}
                        />
                      </div>
                      <div className={styles.field}>
                        <label>Department</label>
                        <input
                          placeholder="Engineering / Design / Operations"
                          value={formState.department || ""}
                          onChange={(e) => setFormState({ ...formState, department: e.target.value })}
                        />
                      </div>
                      {!editingId && (
                        <div className={`${styles.field} ${styles.fieldFull}`}>
                          <label>
                            Initial Login Password (Optional, min 8 chars — creates confirmed Supabase Auth account if not created yet)
                          </label>
                          <input
                            type="password"
                            value={formState.password || ""}
                            onChange={(e) => setFormState({ ...formState, password: e.target.value })}
                          />
                        </div>
                      )}
                    </>
                  )}

                  {activeTab === "employee_tasks" && (
                    <>
                      <div className={styles.field}>
                        <label>Assign To Employee *</label>
                        <select
                          required
                          value={formState.employee_id || ""}
                          onChange={(e) => setFormState({ ...formState, employee_id: e.target.value })}
                        >
                          <option value="">Select Employee...</option>
                          {employeesList.map((emp) => (
                            <option key={emp.id} value={emp.id}>
                              {String(emp.full_name)} ({String(emp.email)})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className={styles.field}>
                        <label>Related Project (Optional)</label>
                        <select
                          value={formState.project_id || ""}
                          onChange={(e) => setFormState({ ...formState, project_id: e.target.value })}
                        >
                          <option value="">None</option>
                          {projectsList.map((proj) => (
                            <option key={proj.id} value={proj.id}>
                              {String(proj.name)}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className={styles.field}>
                        <label>Task Title *</label>
                        <input
                          required
                          value={formState.title || ""}
                          onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                        />
                      </div>
                      <div className={styles.field}>
                        <label>Priority</label>
                        <select
                          value={formState.priority || "medium"}
                          onChange={(e) => setFormState({ ...formState, priority: e.target.value })}
                        >
                          {TASK_PRIORITIES.map((p) => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                      </div>
                      <div className={styles.field}>
                        <label>Deadline</label>
                        <input
                          type="date"
                          value={formState.deadline || ""}
                          onChange={(e) => setFormState({ ...formState, deadline: e.target.value })}
                        />
                      </div>
                      <div className={styles.field}>
                        <label>Status</label>
                        <select
                          value={formState.status || "pending"}
                          onChange={(e) => setFormState({ ...formState, status: e.target.value })}
                        >
                          {TASK_STATUSES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                      <div className={`${styles.field} ${styles.fieldFull}`}>
                        <label>Task Description *</label>
                        <textarea
                          required
                          value={formState.description || ""}
                          onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                        />
                      </div>
                      <div className={`${styles.field} ${styles.fieldFull}`}>
                        <label>Instructions</label>
                        <textarea
                          value={formState.instructions || ""}
                          onChange={(e) => setFormState({ ...formState, instructions: e.target.value })}
                        />
                      </div>
                      {editingId && (
                        <div className={`${styles.field} ${styles.fieldFull}`}>
                          <label>Admin Review Feedback</label>
                          <textarea
                            value={formState.admin_feedback || ""}
                            onChange={(e) =>
                              setFormState({ ...formState, admin_feedback: e.target.value })
                            }
                          />
                        </div>
                      )}
                    </>
                  )}

                  {activeTab === "services" && (
                    <>
                      <div className={styles.field}>
                        <label>Service Title *</label>
                        <input
                          required
                          value={formState.title || ""}
                          onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                        />
                      </div>
                      <div className={styles.field}>
                        <label>Icon Emoji</label>
                        <input
                          placeholder="🤖"
                          value={formState.icon || ""}
                          onChange={(e) => setFormState({ ...formState, icon: e.target.value })}
                        />
                      </div>
                      <div className={`${styles.field} ${styles.fieldFull}`}>
                        <label>Features (comma separated)</label>
                        <input
                          value={formState.features || ""}
                          onChange={(e) => setFormState({ ...formState, features: e.target.value })}
                        />
                      </div>
                      <div className={`${styles.field} ${styles.fieldFull}`}>
                        <label>Description *</label>
                        <textarea
                          required
                          value={formState.description || ""}
                          onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                        />
                      </div>
                    </>
                  )}

                  {activeTab === "events" && (
                    <>
                      <div className={styles.field}>
                        <label>Event Title *</label>
                        <input
                          required
                          value={formState.title || ""}
                          onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                        />
                      </div>
                      <div className={styles.field}>
                        <label>Event Type</label>
                        <input
                          placeholder="Workshop / Launch / Announcement"
                          value={formState.event_type || ""}
                          onChange={(e) => setFormState({ ...formState, event_type: e.target.value })}
                        />
                      </div>
                      <div className={styles.field}>
                        <label>Date</label>
                        <input
                          type="date"
                          value={formState.event_date || ""}
                          onChange={(e) => setFormState({ ...formState, event_date: e.target.value })}
                        />
                      </div>
                      <div className={styles.field}>
                        <label>Location</label>
                        <input
                          placeholder="Online"
                          value={formState.location || ""}
                          onChange={(e) => setFormState({ ...formState, location: e.target.value })}
                        />
                      </div>
                      <div className={`${styles.field} ${styles.fieldFull}`}>
                        <label>Registration URL (Optional)</label>
                        <input
                          type="url"
                          value={formState.registration_url || ""}
                          onChange={(e) =>
                            setFormState({ ...formState, registration_url: e.target.value })
                          }
                        />
                      </div>
                      <div className={`${styles.field} ${styles.fieldFull}`}>
                        <label>Description *</label>
                        <textarea
                          required
                          value={formState.description || ""}
                          onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                        />
                      </div>
                    </>
                  )}

                  <div className={styles.fieldFull}>
                    <button type="submit" className="btn btn-primary" disabled={savingItem}>
                      {savingItem
                        ? "Saving..."
                        : editingId
                          ? "Save Changes"
                          : "Create Entry"}
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className={styles.panel}>
              <div className={styles.toolbarRow}>
                <h2 style={{ marginBottom: 0 }}>
                  {TABS.find((t) => t.key === activeTab)?.label} ({filteredItems.length})
                </h2>
                <div className={styles.filterGroup}>
                  <input
                    type="search"
                    aria-label="Search records"
                    placeholder="Search..."
                    className={styles.searchInput}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  {filterOptions.length > 0 && (
                    <select
                      aria-label="Filter by status"
                      className={styles.inlineSelect}
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <option value="all">All</option>
                      {filterOptions.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  )}
                  <select
                    aria-label="Sort order"
                    className={styles.inlineSelect}
                    value={sortOrder}
                    onChange={(e) =>
                      setSortOrder(e.target.value as "newest" | "oldest")
                    }
                  >
                    <option value="newest">Default / Newest</option>
                    <option value="oldest">Reversed / Oldest</option>
                  </select>
                </div>
              </div>

              {filteredItems.length === 0 ? (
                <p>No records match your filters.</p>
              ) : (
                <div className={styles.recordList}>
                  {filteredItems.map((item) => {
                    const taskSubs =
                      activeTab === "employee_tasks"
                        ? submissionsList.filter((s) => s.task_id === item.id)
                        : [];

                    return (
                      <div key={item.id} className={styles.recordCard}>
                        <div className={styles.recordHeader}>
                          <span className={styles.recordTitle}>
                            {String(
                              item.name ||
                                item.title ||
                                item.full_name ||
                                item.email ||
                                item.id
                            )}
                          </span>
                          <span className={styles.pill}>
                            {String(
                              item.status ||
                                item.category ||
                                item.opportunity_type ||
                                item.event_type ||
                                item.source ||
                                (item.is_published === false || item.is_active === false
                                  ? "Hidden"
                                  : "Active")
                            )}
                          </span>
                        </div>

                        {activeTab === "enquiries" && (
                          <>
                            <div className={styles.recordMeta}>
                              {String(item.name)} ({String(item.email)})
                              {item.phone ? ` • ${String(item.phone)}` : ""}
                              {item.organization ? ` • ${String(item.organization)}` : ""} •{" "}
                              {String(item.category)}
                            </div>
                            <div className={styles.recordBody}>
                              <strong>{String(item.subject)}:</strong> {String(item.message)}
                            </div>
                            <div className={styles.recordActions}>
                              <select
                                aria-label="Enquiry status"
                                className={styles.inlineSelect}
                                value={String(item.status || "New")}
                                onChange={(e) =>
                                  handleUpdateRecord("enquiries", item.id, {
                                    status: e.target.value,
                                  })
                                }
                              >
                                {ENQUIRY_STATUSES.map((s) => (
                                  <option key={s} value={s}>{s}</option>
                                ))}
                              </select>
                              <input
                                type="text"
                                placeholder="Internal notes..."
                                className={styles.searchInput}
                                value={
                                  notesDraft[item.id] ?? String(item.admin_notes || "")
                                }
                                onChange={(e) =>
                                  setNotesDraft({ ...notesDraft, [item.id]: e.target.value })
                                }
                              />
                              <button
                                type="button"
                                className={styles.smallBtn}
                                onClick={() =>
                                  handleUpdateRecord("enquiries", item.id, {
                                    admin_notes:
                                      notesDraft[item.id] ?? String(item.admin_notes || ""),
                                  })
                                }
                              >
                                Save Note
                              </button>
                              <button
                                type="button"
                                className={`${styles.smallBtn} ${styles.dangerBtn}`}
                                onClick={() => handleDeleteRecord("enquiries", item.id)}
                              >
                                Delete
                              </button>
                            </div>
                          </>
                        )}

                        {activeTab === "applications" && (
                          <>
                            <div className={styles.recordMeta}>
                              Role: <strong>{String(item.role_title)}</strong> (
                              {String(item.opportunity_type)}) • {String(item.email)}
                              {item.phone ? ` • ${String(item.phone)}` : ""}
                              {item.college_or_org ? ` • ${String(item.college_or_org)}` : ""}
                            </div>
                            {Boolean(item.portfolio_url) && (
                              <div className={styles.recordMeta}>
                                Portfolio:{" "}
                                <a
                                  href={String(item.portfolio_url)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  style={{ color: "var(--color-accent-blue)" }}
                                >
                                  {String(item.portfolio_url)}
                                </a>
                              </div>
                            )}
                            {Boolean(item.cover_note) && (
                              <div className={styles.recordBody}>{String(item.cover_note)}</div>
                            )}
                            <div className={styles.recordActions}>
                              <select
                                aria-label="Application status"
                                className={styles.inlineSelect}
                                value={String(item.status || "Pending")}
                                onChange={(e) =>
                                  handleUpdateRecord("applications", item.id, {
                                    status: e.target.value,
                                  })
                                }
                              >
                                {APPLICATION_STATUSES.map((s) => (
                                  <option key={s} value={s}>{s}</option>
                                ))}
                              </select>
                              {Boolean(item.resume_path) && (
                                <button
                                  type="button"
                                  className={styles.smallBtn}
                                  onClick={() =>
                                    handleSignedDownload(
                                      `/api/admin/applications/${item.id}/resume`
                                    )
                                  }
                                >
                                  Download Resume
                                </button>
                              )}
                              <button
                                type="button"
                                className={`${styles.smallBtn} ${styles.dangerBtn}`}
                                onClick={() => handleDeleteRecord("applications", item.id)}
                              >
                                Delete
                              </button>
                            </div>
                          </>
                        )}

                        {activeTab === "project_waitlist" && (
                          <>
                            <div className={styles.recordMeta}>
                              Project: <strong>{String(item.project_name)}</strong> •{" "}
                              {String(item.full_name)} ({String(item.email)})
                              {item.organization ? ` • ${String(item.organization)}` : ""}
                            </div>
                            {Boolean(item.use_case) && (
                              <div className={styles.recordBody}>{String(item.use_case)}</div>
                            )}
                            <div className={styles.recordActions}>
                              <select
                                aria-label="Project waitlist status"
                                className={styles.inlineSelect}
                                value={String(item.status || "pending")}
                                onChange={(e) =>
                                  handleUpdateRecord("project_waitlist", item.id, {
                                    status: e.target.value,
                                  })
                                }
                              >
                                {PROJECT_WAITLIST_STATUSES.map((s) => (
                                  <option key={s} value={s}>{s}</option>
                                ))}
                              </select>
                              <button
                                type="button"
                                className={`${styles.smallBtn} ${styles.dangerBtn}`}
                                onClick={() =>
                                  handleDeleteRecord("project_waitlist", item.id)
                                }
                              >
                                Delete
                              </button>
                            </div>
                          </>
                        )}

                        {activeTab === "waitlist" && (
                          <div className={styles.recordActions}>
                            <span className={styles.recordMeta}>
                              Source: {String(item.source || "website")} •{" "}
                              {new Date(String(item.created_at)).toLocaleDateString()}
                            </span>
                            <select
                              aria-label="Subscription status"
                              className={styles.inlineSelect}
                              value={String(item.status || "subscribed")}
                              onChange={(e) =>
                                handleUpdateRecord("waitlist", item.id, {
                                  status: e.target.value,
                                })
                              }
                            >
                              {NEWSLETTER_STATUSES.map((s) => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                            <button
                              type="button"
                              className={`${styles.smallBtn} ${styles.dangerBtn}`}
                              onClick={() => handleDeleteRecord("waitlist", item.id)}
                            >
                              Remove
                            </button>
                          </div>
                        )}

                        {activeTab === "employees" && (
                          <>
                            <div className={styles.recordMeta}>
                              {String(item.email)} • {String(item.role_title)} •{" "}
                              {String(item.department)} • Auth Linked:{" "}
                              {item.user_id ? "Yes" : "Pending First Login / Auth Account"}
                            </div>
                            <div className={styles.recordActions}>
                              <button
                                type="button"
                                className={styles.smallBtn}
                                onClick={() => startEditing(item)}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className={styles.smallBtn}
                                onClick={() =>
                                  handleUpdateRecord("employees", item.id, {
                                    is_active: !Boolean(item.is_active),
                                  })
                                }
                              >
                                {item.is_active ? "Deactivate" : "Activate"}
                              </button>
                              <button
                                type="button"
                                className={`${styles.smallBtn} ${styles.dangerBtn}`}
                                onClick={() => handleDeleteRecord("employees", item.id)}
                              >
                                Delete
                              </button>
                            </div>
                          </>
                        )}

                        {activeTab === "employee_tasks" && (
                          <>
                            <div className={styles.recordMeta}>
                              Assigned to:{" "}
                              <strong>
                                {employeeNameMap.get(String(item.employee_id)) ||
                                  String(item.employee_id)}
                              </strong>{" "}
                              • Priority: {String(item.priority)} • Deadline:{" "}
                              {item.deadline ? String(item.deadline) : "None"}
                            </div>
                            <div className={styles.recordBody}>{String(item.description)}</div>
                            {Boolean(item.admin_feedback) && (
                              <div className={styles.noticeMsg}>
                                Feedback: {String(item.admin_feedback)}
                              </div>
                            )}
                            <div className={styles.recordActions}>
                              <select
                                aria-label="Task status"
                                className={styles.inlineSelect}
                                value={String(item.status || "pending")}
                                onChange={(e) =>
                                  handleUpdateRecord("employee_tasks", item.id, {
                                    status: e.target.value,
                                  })
                                }
                              >
                                {TASK_STATUSES.map((s) => (
                                  <option key={s} value={s}>{s}</option>
                                ))}
                              </select>
                              <button
                                type="button"
                                className={styles.smallBtn}
                                onClick={() => startEditing(item)}
                              >
                                Edit / Add Feedback
                              </button>
                              <button
                                type="button"
                                className={`${styles.smallBtn} ${styles.dangerBtn}`}
                                onClick={() =>
                                  handleDeleteRecord("employee_tasks", item.id)
                                }
                              >
                                Delete
                              </button>
                            </div>
                            {taskSubs.length > 0 && (
                              <div className={styles.subHistory}>
                                <strong>Employee Submissions ({taskSubs.length})</strong>
                                {taskSubs.map((sub) => (
                                  <div key={sub.id} className={styles.subItem}>
                                    <div className={styles.recordMeta}>
                                      {new Date(String(sub.submitted_at)).toLocaleString()}
                                    </div>
                                    <div className={styles.recordBody}>{String(sub.notes)}</div>
                                    {Boolean(sub.file_path) && (
                                      <button
                                        type="button"
                                        className={styles.smallBtn}
                                        onClick={() =>
                                          handleSignedDownload(
                                            `/api/admin/submissions/${sub.id}/file`
                                          )
                                        }
                                      >
                                        Download {String(sub.file_name || "Deliverable")}
                                      </button>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </>
                        )}

                        {(activeTab === "projects" ||
                          activeTab === "services" ||
                          activeTab === "opportunities" ||
                          activeTab === "events" ||
                          activeTab === "blog_posts" ||
                          activeTab === "announcements") && (
                          <>
                            <div className={styles.recordBody}>
                              {String(
                                item.description || item.excerpt || item.summary || ""
                              )}
                            </div>
                            <div className={styles.recordActions}>
                              <button
                                type="button"
                                className={styles.smallBtn}
                                onClick={() => startEditing(item)}
                              >
                                Edit
                              </button>
                              {activeTab === "opportunities" ? (
                                <button
                                  type="button"
                                  className={styles.smallBtn}
                                  onClick={() =>
                                    handleUpdateRecord("opportunities", item.id, {
                                      is_active: !Boolean(item.is_active),
                                    })
                                  }
                                >
                                  {item.is_active ? "Pause Listing" : "Activate Listing"}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  className={styles.smallBtn}
                                  onClick={() =>
                                    handleUpdateRecord(activeTab, item.id, {
                                      is_published: !Boolean(item.is_published),
                                    })
                                  }
                                >
                                  {item.is_published ? "Unpublish" : "Publish"}
                                </button>
                              )}
                              <button
                                type="button"
                                className={`${styles.smallBtn} ${styles.dangerBtn}`}
                                onClick={() => handleDeleteRecord(activeTab, item.id)}
                              >
                                Delete
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
