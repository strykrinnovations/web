import {
  getSupabasePublicClient,
  isMissingRelationError,
  isSupabaseConfigured,
} from "./supabase";

export type ProjectCategory = "Completed" | "Ongoing" | "Upcoming";
export type OpportunityType =
  | "Internship"
  | "Full-time"
  | "Part-time"
  | "Freelance"
  | "Other";
export type OpportunityStatus = "Open" | "Closed" | "On Hold";

export interface ProjectItem {
  id: string;
  slug: string;
  name: string;
  category: ProjectCategory;
  status: string;
  description: string;
  overview?: string | null;
  objectives?: string[];
  features: string[];
  tech_stack: string[];
  image_url?: string | null;
  demo_url?: string | null;
  documentation_url?: string | null;
  documentation_notes?: string | null;
  repo_url?: string | null;
  progress_percent?: number;
  display_order: number;
  is_published: boolean;
}

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  icon: string;
  description: string;
  features: string[];
  pricing_note?: string | null;
  display_order: number;
  is_published: boolean;
}

export interface OpportunityItem {
  id: string;
  slug: string;
  title: string;
  opportunity_type: OpportunityType;
  location: string;
  description: string;
  requirements: string[];
  responsibilities?: string[];
  deadline?: string | null;
  status?: OpportunityStatus;
  is_active: boolean;
  display_order: number;
}

export interface EventItem {
  id: string;
  slug: string;
  title: string;
  event_type: string;
  event_date: string | null;
  location: string;
  description: string;
  registration_url?: string | null;
  image_url?: string | null;
  is_published: boolean;
}

export interface BlogPostItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  cover_image_url?: string | null;
  read_time: string;
  is_published: boolean;
  published_at?: string | null;
  created_at?: string;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  summary: string;
  body: string;
  category: string;
  is_published: boolean;
  published_at?: string | null;
  created_at?: string;
}

export const FALLBACK_PROJECTS: ProjectItem[] = [
  {
    id: "fallback-strykr-ai-assistant",
    slug: "strykr-ai-assistant",
    name: "Strykr AI Assistant",
    category: "Ongoing",
    status: "In Development",
    description:
      "A comprehensive business assistant capable of scheduling, email drafting, and data retrieval.",
    features: [
      "Natural Language Processing",
      "Calendar Integration",
      "Automated Drafting",
    ],
    tech_stack: ["Next.js", "LLMs", "API Integrations"],
    display_order: 1,
    is_published: true,
  },
  {
    id: "fallback-documind-chatbot",
    slug: "documind-chatbot",
    name: "DocuMind Chatbot",
    category: "Upcoming",
    status: "Coming Soon",
    description:
      "Upload large PDFs or enterprise documents and instantly interact, summarize, and extract data.",
    features: ["Instant Summarization", "Vector Search", "Secure Storage"],
    tech_stack: ["Vector DB", "LangChain", "Python"],
    display_order: 2,
    is_published: true,
  },
  {
    id: "fallback-flowsight-analytics",
    slug: "flowsight-analytics",
    name: "FlowSight Analytics",
    category: "Upcoming",
    status: "Planning Phase",
    description:
      "Real-time visual dashboards powered by predictive analytics to forecast business trends.",
    features: ["Predictive Modeling", "Custom Reports", "Real-Time Sync"],
    tech_stack: ["Analytics", "Next.js", "PostgreSQL"],
    display_order: 3,
    is_published: true,
  },
];

export const FALLBACK_SERVICES: ServiceItem[] = [
  {
    id: "fallback-ai-automation",
    slug: "ai-automation",
    title: "AI Automation",
    icon: "🤖",
    description:
      "Custom intelligent workflows designed to reduce manual effort, eliminate human error, and accelerate business processes.",
    features: [
      "Workflow Optimization",
      "Predictive Task Management",
      "Automated Reporting",
    ],
    display_order: 1,
    is_published: true,
  },
  {
    id: "fallback-saas-development",
    slug: "saas-development",
    title: "SaaS Development",
    icon: "☁️",
    description:
      "End-to-end development of scalable, cloud-based software platforms tailored to your specific enterprise requirements.",
    features: [
      "Multi-tenant Architecture",
      "Subscription Management",
      "Cloud Deployment",
    ],
    display_order: 2,
    is_published: true,
  },
  {
    id: "fallback-web-development",
    slug: "web-development",
    title: "Web Development",
    icon: "💻",
    description:
      "Modern, high-performance web applications built with the latest frameworks like Next.js and React.",
    features: ["Responsive Design", "SEO Optimization", "PWA Support"],
    display_order: 3,
    is_published: true,
  },
  {
    id: "fallback-ai-chatbots",
    slug: "ai-chatbots",
    title: "AI Chatbots",
    icon: "💬",
    description:
      "Intelligent conversational agents utilizing LLMs to provide 24/7 customer support and internal knowledge retrieval.",
    features: [
      "Context-Aware Responses",
      "Custom Knowledge Bases",
      "Omnichannel Integration",
    ],
    display_order: 4,
    is_published: true,
  },
  {
    id: "fallback-dashboard-systems",
    slug: "dashboard-systems",
    title: "Dashboard Systems",
    icon: "📊",
    description:
      "Interactive analytics dashboards that provide real-time insights into your business metrics and operations.",
    features: ["Data Visualization", "Real-Time Updates", "Custom Metrics"],
    display_order: 5,
    is_published: true,
  },
  {
    id: "fallback-api-integrations",
    slug: "api-integrations",
    title: "API Integrations",
    icon: "🔌",
    description:
      "Seamless integration of third-party services and legacy systems to create unified, connected architectures.",
    features: ["REST/GraphQL Support", "Secure Authentication", "High Throughput"],
    display_order: 6,
    is_published: true,
  },
];

export const FALLBACK_OPPORTUNITIES: OpportunityItem[] = [
  {
    id: "fallback-frontend-intern",
    slug: "frontend-developer-intern",
    title: "Frontend Developer Intern",
    opportunity_type: "Internship",
    location: "Remote",
    description:
      "Work with Next.js and React to build beautiful, responsive user interfaces for our upcoming SaaS products.",
    requirements: [
      "HTML, CSS, TypeScript",
      "React / Next.js fundamentals",
      "Responsive UI mindset",
    ],
    status: "Open",
    is_active: true,
    display_order: 1,
  },
  {
    id: "fallback-ai-intern",
    slug: "ai-engineer-intern",
    title: "AI Engineer Intern",
    opportunity_type: "Internship",
    location: "Hybrid / Remote",
    description:
      "Help develop and train local machine learning models and integrate LLM APIs into our automation pipelines.",
    requirements: [
      "Python & ML fundamentals",
      "API integration experience",
      "Interest in LLMs and automation",
    ],
    status: "Open",
    is_active: true,
    display_order: 2,
  },
  {
    id: "fallback-design-intern",
    slug: "product-design-intern",
    title: "Product Design Intern",
    opportunity_type: "Internship",
    location: "Remote",
    description:
      "Create stunning UI/UX designs, wireframes, and prototypes for our suite of AI tools.",
    requirements: [
      "Figma or UI prototyping tools",
      "Clean visual hierarchy",
      "User-centric design approach",
    ],
    status: "Open",
    is_active: true,
    display_order: 3,
  },
];

export const FALLBACK_BLOG_POSTS: BlogPostItem[] = [
  {
    id: "fallback-blog-ai-automation",
    title: "The Future of AI Automation in Enterprise",
    slug: "future-of-ai-automation-in-enterprise",
    category: "Artificial Intelligence",
    published_at: "2026-08-15T00:00:00Z",
    excerpt:
      "How large language models are transforming traditional workflows and enabling true business automation.",
    content:
      "How large language models are transforming traditional workflows and enabling true business automation across operations, support, and internal knowledge systems.",
    read_time: "5 min read",
    is_published: true,
  },
  {
    id: "fallback-blog-scalable-saas",
    title: "Building Scalable SaaS Architectures",
    slug: "building-scalable-saas-architectures",
    category: "Engineering",
    published_at: "2026-08-10T00:00:00Z",
    excerpt:
      "Deep dive into our technology stack and how we design our platforms for infinite scalability.",
    content:
      "Deep dive into our technology stack and how we design cloud-native platforms with reliable APIs, database security, and responsive interfaces.",
    read_time: "8 min read",
    is_published: true,
  },
  {
    id: "fallback-blog-student-startups",
    title: "Why Student-Led Startups are Driving Innovation",
    slug: "why-student-led-startups-are-driving-innovation",
    category: "Company",
    published_at: "2026-08-05T00:00:00Z",
    excerpt:
      "The unique advantages of having a team built entirely of passionate students pushing the boundaries.",
    content:
      "The unique advantages of having a team built of passionate student builders rapidly experimenting, learning, and shipping real-world AI solutions.",
    read_time: "4 min read",
    is_published: true,
  },
];

async function fetchPublishedFromTable<T>(
  table: string,
  filterColumn: string,
  orderColumn: string,
  ascending: boolean,
  fallback: T[]
): Promise<{ items: T[]; fromDatabase: boolean }> {
  if (!isSupabaseConfigured()) {
    return { items: fallback, fromDatabase: false };
  }

  try {
    const supabase = getSupabasePublicClient();
    const { data, error } = await supabase
      .from(table)
      .select("*")
      .eq(filterColumn, true)
      .order(orderColumn, { ascending });

    if (error) {
      if (!isMissingRelationError(error)) {
        console.error(`Supabase read failed for ${table}:`, error.message);
      }
      return { items: fallback, fromDatabase: false };
    }

    if (!data || data.length === 0) {
      return { items: fallback, fromDatabase: true };
    }

    return { items: data as T[], fromDatabase: true };
  } catch {
    return { items: fallback, fromDatabase: false };
  }
}

export function getPublicProjects() {
  return fetchPublishedFromTable<ProjectItem>(
    "projects",
    "is_published",
    "display_order",
    true,
    FALLBACK_PROJECTS
  );
}

export async function getPublicProjectBySlug(
  slug: string
): Promise<ProjectItem | null> {
  const { items } = await getPublicProjects();
  return items.find((item) => item.slug === slug) ?? null;
}

export function getPublicServices() {
  return fetchPublishedFromTable<ServiceItem>(
    "services",
    "is_published",
    "display_order",
    true,
    FALLBACK_SERVICES
  );
}

export async function getPublicOpportunities() {
  const result = await fetchPublishedFromTable<OpportunityItem>(
    "opportunities",
    "is_active",
    "display_order",
    true,
    FALLBACK_OPPORTUNITIES
  );
  return {
    ...result,
    items: result.items.filter((item) => !item.status || item.status === "Open"),
  };
}

export function getPublicEvents() {
  return fetchPublishedFromTable<EventItem>(
    "events",
    "is_published",
    "event_date",
    true,
    []
  );
}

export function getPublicBlogPosts() {
  return fetchPublishedFromTable<BlogPostItem>(
    "blog_posts",
    "is_published",
    "published_at",
    false,
    FALLBACK_BLOG_POSTS
  );
}

export async function getPublicBlogPostBySlug(
  slug: string
): Promise<BlogPostItem | null> {
  const { items } = await getPublicBlogPosts();
  return items.find((item) => item.slug === slug) ?? null;
}

export function getPublicAnnouncements() {
  return fetchPublishedFromTable<AnnouncementItem>(
    "announcements",
    "is_published",
    "published_at",
    false,
    []
  );
}
