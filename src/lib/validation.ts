export const ENQUIRY_CATEGORIES = [
  "General",
  "Project",
  "Service",
  "Collaboration",
  "Recruitment",
] as const;

export const ENQUIRY_STATUSES = [
  "New",
  "In Review",
  "Replied",
  "Archived",
  "Closed",
] as const;

export const OPPORTUNITY_TYPES = [
  "Internship",
  "Full-time",
  "Part-time",
  "Freelance",
  "Other",
] as const;

export const OPPORTUNITY_STATUSES = ["Open", "Closed", "On Hold"] as const;

export const APPLICATION_STATUSES = [
  "Pending",
  "Shortlisted",
  "Interview",
  "Accepted",
  "Rejected",
] as const;

export const PROJECT_CATEGORIES = [
  "Completed",
  "Ongoing",
  "Upcoming",
] as const;

export const NEWSLETTER_STATUSES = ["subscribed", "unsubscribed"] as const;

export const PROJECT_WAITLIST_STATUSES = [
  "pending",
  "approved",
  "invited",
  "archived",
] as const;

export const TASK_PRIORITIES = ["low", "medium", "high", "urgent"] as const;

export const TASK_STATUSES = [
  "pending",
  "ongoing",
  "submitted",
  "completed",
] as const;

const EMAIL_REGEX = /^[a-z0-9.!#$&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i;

export function isValidEmail(value: string): boolean {
  const trimmed = value.trim();
  return EMAIL_REGEX.test(trimmed) && trimmed.length <= 254;
}

/**
 * Escape LIKE/ILIKE wildcards (`\`, `%`, `_`) so exact case-insensitive lookups
 * cannot match unintended rows via SQL wildcard characters.
 */
export function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
}

export function sanitizeText(value: unknown, maxLength = 500): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

export function isValidOptionalUrl(value: string): boolean {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function parseStringList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(/[\n,]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const rateBuckets = new Map<string, number[]>();

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

/**
 * Simple sliding-window rate limiter to mitigate spam bursts on form endpoints.
 */
export function isRateLimited(
  ip: string,
  scope: string,
  maxRequests = 8,
  windowMs = 10 * 60 * 1000
): boolean {
  const key = `${scope}:${ip}`;
  const now = Date.now();
  const recent = (rateBuckets.get(key) ?? []).filter((ts) => now - ts < windowMs);
  if (recent.length >= maxRequests) {
    rateBuckets.set(key, recent);
    return true;
  }
  recent.push(now);
  rateBuckets.set(key, recent);
  return false;
}
