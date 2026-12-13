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
  isValidEmail,
  isValidOptionalUrl,
  parseStringList,
  sanitizeText,
  slugify,
} from "./validation";

export type AdminResource =
  | "projects"
  | "services"
  | "opportunities"
  | "events"
  | "blog_posts"
  | "announcements"
  | "enquiries"
  | "applications"
  | "waitlist"
  | "project_waitlist"
  | "employees"
  | "employee_tasks"
  | "task_submissions";

interface ResourceConfig {
  table: string;
  orderBy: string;
  ascending: boolean;
  allowCreate: boolean;
  allowUpdate: boolean;
  allowDelete: boolean;
}

export const RESOURCE_CONFIG: Record<AdminResource, ResourceConfig> = {
  projects: {
    table: "projects",
    orderBy: "display_order",
    ascending: true,
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
  },
  services: {
    table: "services",
    orderBy: "display_order",
    ascending: true,
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
  },
  opportunities: {
    table: "opportunities",
    orderBy: "display_order",
    ascending: true,
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
  },
  events: {
    table: "events",
    orderBy: "created_at",
    ascending: false,
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
  },
  blog_posts: {
    table: "blog_posts",
    orderBy: "created_at",
    ascending: false,
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
  },
  announcements: {
    table: "announcements",
    orderBy: "created_at",
    ascending: false,
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
  },
  enquiries: {
    table: "enquiries",
    orderBy: "created_at",
    ascending: false,
    allowCreate: false,
    allowUpdate: true,
    allowDelete: true,
  },
  applications: {
    table: "applications",
    orderBy: "created_at",
    ascending: false,
    allowCreate: false,
    allowUpdate: true,
    allowDelete: true,
  },
  waitlist: {
    table: "waitlist_subscribers",
    orderBy: "created_at",
    ascending: false,
    allowCreate: false,
    allowUpdate: true,
    allowDelete: true,
  },
  project_waitlist: {
    table: "project_waitlist",
    orderBy: "created_at",
    ascending: false,
    allowCreate: false,
    allowUpdate: true,
    allowDelete: true,
  },
  employees: {
    table: "employees",
    orderBy: "created_at",
    ascending: false,
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
  },
  employee_tasks: {
    table: "employee_tasks",
    orderBy: "created_at",
    ascending: false,
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
  },
  task_submissions: {
    table: "task_submissions",
    orderBy: "submitted_at",
    ascending: false,
    allowCreate: false,
    allowUpdate: false,
    allowDelete: true,
  },
};

export function isAdminResource(value: string): value is AdminResource {
  return value in RESOURCE_CONFIG;
}

export function buildResourcePayload(
  resource: AdminResource,
  body: Record<string, unknown>,
  isCreate: boolean
): { data?: Record<string, unknown>; error?: string } {
  if (resource === "projects") {
    const name = sanitizeText(body.name, 140);
    const description = sanitizeText(body.description, 2000);
    const category = sanitizeText(body.category, 30) || "Ongoing";
    const status = sanitizeText(body.status, 60) || "In Development";
    const imageUrl = sanitizeText(body.image_url, 400);
    const demoUrl = sanitizeText(body.demo_url, 400);
    const docUrl = sanitizeText(body.documentation_url, 400);
    const repoUrl = sanitizeText(body.repo_url, 400);

    if (isCreate && name.length < 2) return { error: "Project name is required." };
    if (isCreate && description.length < 5) return { error: "Project description is required." };
    if (
      body.category !== undefined &&
      !PROJECT_CATEGORIES.includes(category as (typeof PROJECT_CATEGORIES)[number])
    ) {
      return { error: "Invalid project category." };
    }
    if (
      !isValidOptionalUrl(imageUrl) ||
      !isValidOptionalUrl(demoUrl) ||
      !isValidOptionalUrl(docUrl) ||
      !isValidOptionalUrl(repoUrl)
    ) {
      return { error: "Project URLs must start with http:// or https://." };
    }

    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (body.name !== undefined) payload.name = name;
    if (isCreate) {
      payload.slug =
        slugify(sanitizeText(body.slug, 80) || name) || `project-${Date.now()}`;
    } else if (body.slug !== undefined && sanitizeText(body.slug, 80)) {
      payload.slug = slugify(sanitizeText(body.slug, 80));
    }
    if (body.category !== undefined || isCreate) payload.category = category;
    if (body.status !== undefined || isCreate) payload.status = status;
    if (body.description !== undefined) payload.description = description;
    if (body.overview !== undefined) payload.overview = sanitizeText(body.overview, 5000) || null;
    if (body.objectives !== undefined) payload.objectives = parseStringList(body.objectives);
    if (body.features !== undefined) payload.features = parseStringList(body.features);
    if (body.tech_stack !== undefined) payload.tech_stack = parseStringList(body.tech_stack);
    if (body.image_url !== undefined) payload.image_url = imageUrl || null;
    if (body.demo_url !== undefined) payload.demo_url = demoUrl || null;
    if (body.documentation_url !== undefined) payload.documentation_url = docUrl || null;
    if (body.documentation_notes !== undefined) {
      payload.documentation_notes = sanitizeText(body.documentation_notes, 6000) || null;
    }
    if (body.repo_url !== undefined) payload.repo_url = repoUrl || null;
    if (body.progress_percent !== undefined) {
      const pct = Math.max(0, Math.min(100, Number(body.progress_percent) || 0));
      payload.progress_percent = pct;
    }
    if (body.display_order !== undefined) payload.display_order = Number(body.display_order) || 0;
    if (body.is_published !== undefined) payload.is_published = Boolean(body.is_published);
    return { data: payload };
  }

  if (resource === "services") {
    const title = sanitizeText(body.title, 120);
    const description = sanitizeText(body.description, 2000);
    if (isCreate && title.length < 2) return { error: "Service title is required." };
    if (isCreate && description.length < 5) return { error: "Service description is required." };

    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (body.title !== undefined) payload.title = title;
    if (isCreate) payload.slug = slugify(sanitizeText(body.slug, 80) || title) || `service-${Date.now()}`;
    if (body.icon !== undefined || isCreate) payload.icon = sanitizeText(body.icon, 16) || "⚡";
    if (body.description !== undefined) payload.description = description;
    if (body.features !== undefined) payload.features = parseStringList(body.features);
    if (body.pricing_note !== undefined) payload.pricing_note = sanitizeText(body.pricing_note, 200) || null;
    if (body.display_order !== undefined) payload.display_order = Number(body.display_order) || 0;
    if (body.is_published !== undefined) payload.is_published = Boolean(body.is_published);
    return { data: payload };
  }

  if (resource === "opportunities") {
    const title = sanitizeText(body.title, 140);
    const description = sanitizeText(body.description, 2000);
    const oppType = sanitizeText(body.opportunity_type, 40) || "Internship";
    const status = sanitizeText(body.status, 30) || "Open";

    if (isCreate && title.length < 2) return { error: "Opportunity title is required." };
    if (isCreate && description.length < 5) return { error: "Opportunity description is required." };
    if (
      body.opportunity_type !== undefined &&
      !OPPORTUNITY_TYPES.includes(oppType as (typeof OPPORTUNITY_TYPES)[number])
    ) {
      return { error: "Invalid opportunity type." };
    }
    if (
      body.status !== undefined &&
      !OPPORTUNITY_STATUSES.includes(status as (typeof OPPORTUNITY_STATUSES)[number])
    ) {
      return { error: "Invalid hiring status." };
    }

    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (body.title !== undefined) payload.title = title;
    if (isCreate) payload.slug = slugify(sanitizeText(body.slug, 80) || title) || `role-${Date.now()}`;
    if (body.opportunity_type !== undefined || isCreate) payload.opportunity_type = oppType;
    if (body.location !== undefined || isCreate) payload.location = sanitizeText(body.location, 100) || "Remote";
    if (body.description !== undefined) payload.description = description;
    if (body.requirements !== undefined) payload.requirements = parseStringList(body.requirements);
    if (body.responsibilities !== undefined) payload.responsibilities = parseStringList(body.responsibilities);
    if (body.deadline !== undefined) payload.deadline = sanitizeText(body.deadline, 40) || null;
    if (body.status !== undefined || isCreate) payload.status = status;
    if (body.display_order !== undefined) payload.display_order = Number(body.display_order) || 0;
    if (body.is_active !== undefined) payload.is_active = Boolean(body.is_active);
    return { data: payload };
  }

  if (resource === "events") {
    const title = sanitizeText(body.title, 160);
    const description = sanitizeText(body.description, 3000);
    const regUrl = sanitizeText(body.registration_url, 400);
    const imgUrl = sanitizeText(body.image_url, 400);

    if (isCreate && title.length < 2) return { error: "Event title is required." };
    if (isCreate && description.length < 5) return { error: "Event description is required." };
    if (!isValidOptionalUrl(regUrl) || !isValidOptionalUrl(imgUrl)) {
      return { error: "Event URLs must start with http:// or https://." };
    }

    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (body.title !== undefined) payload.title = title;
    if (isCreate) payload.slug = slugify(sanitizeText(body.slug, 80) || title) || `event-${Date.now()}`;
    if (body.event_type !== undefined || isCreate) payload.event_type = sanitizeText(body.event_type, 60) || "Announcement";
    if (body.event_date !== undefined) payload.event_date = sanitizeText(body.event_date, 50) || null;
    if (body.location !== undefined || isCreate) payload.location = sanitizeText(body.location, 120) || "Online";
    if (body.description !== undefined) payload.description = description;
    if (body.registration_url !== undefined) payload.registration_url = regUrl || null;
    if (body.image_url !== undefined) payload.image_url = imgUrl || null;
    if (body.is_published !== undefined) payload.is_published = Boolean(body.is_published);
    return { data: payload };
  }

  if (resource === "blog_posts") {
    const title = sanitizeText(body.title, 180);
    const excerpt = sanitizeText(body.excerpt, 600);
    const content = sanitizeText(body.content, 20000);
    const coverImage = sanitizeText(body.cover_image_url, 400);

    if (isCreate && title.length < 2) return { error: "Blog title is required." };
    if (isCreate && excerpt.length < 5) return { error: "Blog excerpt/description is required." };
    if (isCreate && content.length < 10) return { error: "Blog content is required." };
    if (!isValidOptionalUrl(coverImage)) {
      return { error: "Cover image URL must start with http:// or https://." };
    }

    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (body.title !== undefined) payload.title = title;
    if (isCreate) {
      payload.slug =
        slugify(sanitizeText(body.slug, 90) || title) || `post-${Date.now()}`;
    } else if (body.slug !== undefined && sanitizeText(body.slug, 90)) {
      payload.slug = slugify(sanitizeText(body.slug, 90));
    }
    if (body.excerpt !== undefined) payload.excerpt = excerpt;
    if (body.content !== undefined) payload.content = content;
    if (body.category !== undefined || isCreate) {
      payload.category = sanitizeText(body.category, 60) || "Engineering";
    }
    if (body.cover_image_url !== undefined) payload.cover_image_url = coverImage || null;
    if (body.read_time !== undefined || isCreate) {
      payload.read_time = sanitizeText(body.read_time, 30) || "5 min read";
    }
    if (body.is_published !== undefined) {
      payload.is_published = Boolean(body.is_published);
      if (Boolean(body.is_published)) {
        payload.published_at = sanitizeText(body.published_at, 50) || new Date().toISOString();
      }
    }
    return { data: payload };
  }

  if (resource === "announcements") {
    const title = sanitizeText(body.title, 180);
    const summary = sanitizeText(body.summary, 500);
    const annBody = sanitizeText(body.body, 8000);

    if (isCreate && title.length < 2) return { error: "Announcement title is required." };
    if (isCreate && summary.length < 4) return { error: "Announcement summary is required." };
    if (isCreate && annBody.length < 5) return { error: "Announcement content is required." };

    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (body.title !== undefined) payload.title = title;
    if (body.summary !== undefined) payload.summary = summary;
    if (body.body !== undefined) payload.body = annBody;
    if (body.category !== undefined || isCreate) {
      payload.category = sanitizeText(body.category, 50) || "Update";
    }
    if (body.is_published !== undefined) {
      payload.is_published = Boolean(body.is_published);
      if (Boolean(body.is_published)) {
        payload.published_at = sanitizeText(body.published_at, 50) || new Date().toISOString();
      }
    }
    return { data: payload };
  }

  if (resource === "enquiries") {
    const status = sanitizeText(body.status, 30);
    if (
      body.status !== undefined &&
      !ENQUIRY_STATUSES.includes(status as (typeof ENQUIRY_STATUSES)[number])
    ) {
      return { error: "Invalid enquiry status." };
    }
    const payload: Record<string, unknown> = {};
    if (body.status !== undefined) payload.status = status;
    if (body.admin_notes !== undefined) payload.admin_notes = sanitizeText(body.admin_notes, 2000) || null;
    return { data: payload };
  }

  if (resource === "applications") {
    const status = sanitizeText(body.status, 30);
    if (
      body.status !== undefined &&
      !APPLICATION_STATUSES.includes(status as (typeof APPLICATION_STATUSES)[number])
    ) {
      return { error: "Invalid application status." };
    }
    const payload: Record<string, unknown> = {};
    if (body.status !== undefined) payload.status = status;
    if (body.admin_notes !== undefined) payload.admin_notes = sanitizeText(body.admin_notes, 2000) || null;
    return { data: payload };
  }

  if (resource === "waitlist") {
    const status = sanitizeText(body.status, 30);
    if (
      body.status !== undefined &&
      !NEWSLETTER_STATUSES.includes(status as (typeof NEWSLETTER_STATUSES)[number])
    ) {
      return { error: "Invalid subscription status." };
    }
    const payload: Record<string, unknown> = {};
    if (body.status !== undefined) {
      payload.status = status;
      payload.unsubscribed_at = status === "unsubscribed" ? new Date().toISOString() : null;
    }
    return { data: payload };
  }

  if (resource === "project_waitlist") {
    const status = sanitizeText(body.status, 30);
    if (
      body.status !== undefined &&
      !PROJECT_WAITLIST_STATUSES.includes(
        status as (typeof PROJECT_WAITLIST_STATUSES)[number]
      )
    ) {
      return { error: "Invalid project waitlist status." };
    }
    const payload: Record<string, unknown> = {};
    if (body.status !== undefined) payload.status = status;
    if (body.admin_notes !== undefined) payload.admin_notes = sanitizeText(body.admin_notes, 2000) || null;
    return { data: payload };
  }

  if (resource === "employees") {
    const email = sanitizeText(body.email, 254).toLowerCase();
    const fullName = sanitizeText(body.full_name, 120);
    if (isCreate && !isValidEmail(email)) return { error: "Valid employee email is required." };
    if (isCreate && fullName.length < 2) return { error: "Employee full name is required." };

    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (body.email !== undefined) payload.email = email;
    if (body.full_name !== undefined) payload.full_name = fullName;
    if (body.role_title !== undefined || isCreate) {
      payload.role_title = sanitizeText(body.role_title, 100) || "Team Member";
    }
    if (body.department !== undefined || isCreate) {
      payload.department = sanitizeText(body.department, 80) || "Engineering";
    }
    if (body.is_active !== undefined) payload.is_active = Boolean(body.is_active);
    return { data: payload };
  }

  if (resource === "employee_tasks") {
    const employeeId = sanitizeText(body.employee_id, 80);
    const projectId = sanitizeText(body.project_id, 80);
    const title = sanitizeText(body.title, 160);
    const description = sanitizeText(body.description, 4000);
    const priority = sanitizeText(body.priority, 20) || "medium";
    const status = sanitizeText(body.status, 20) || "pending";

    if (isCreate && !/^[0-9a-f-]{36}$/i.test(employeeId)) {
      return { error: "Please select an employee." };
    }
    if (isCreate && title.length < 2) return { error: "Task title is required." };
    if (isCreate && description.length < 5) return { error: "Task description is required." };
    if (
      body.priority !== undefined &&
      !TASK_PRIORITIES.includes(priority as (typeof TASK_PRIORITIES)[number])
    ) {
      return { error: "Invalid task priority." };
    }
    if (
      body.status !== undefined &&
      !TASK_STATUSES.includes(status as (typeof TASK_STATUSES)[number])
    ) {
      return { error: "Invalid task status." };
    }

    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (body.employee_id !== undefined) payload.employee_id = employeeId;
    if (body.project_id !== undefined) {
      payload.project_id = /^[0-9a-f-]{36}$/i.test(projectId) ? projectId : null;
    }
    if (body.title !== undefined) payload.title = title;
    if (body.description !== undefined) payload.description = description;
    if (body.instructions !== undefined) {
      payload.instructions = sanitizeText(body.instructions, 4000) || null;
    }
    if (body.priority !== undefined || isCreate) payload.priority = priority;
    if (body.status !== undefined || isCreate) payload.status = status;
    if (body.deadline !== undefined) payload.deadline = sanitizeText(body.deadline, 40) || null;
    if (body.admin_feedback !== undefined) {
      payload.admin_feedback = sanitizeText(body.admin_feedback, 3000) || null;
    }
    return { data: payload };
  }

  return { error: "Unsupported write operation." };
}
