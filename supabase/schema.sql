-- =============================================================================
-- STRYKR INNOVATIONS — SUPABASE DATABASE SCHEMA, RLS POLICIES & SEED DATA
-- Additive & idempotent: safe to re-run without dropping or resetting data.
-- Run in Supabase Dashboard -> SQL Editor.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Admin Users (Allowlist for Supabase Auth authenticated admins)
CREATE TABLE IF NOT EXISTS public.admin_users (
  email TEXT PRIMARY KEY,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.admin_users (email, role)
VALUES ('strykrinnovations@gmail.com', 'super_admin')
ON CONFLICT (email) DO NOTHING;

-- Helper function for RLS admin checks
CREATE OR REPLACE FUNCTION public.is_strykr_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users a
    WHERE lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- 2. Projects / Products
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Ongoing' CHECK (category IN ('Completed', 'Ongoing', 'Upcoming')),
  status TEXT NOT NULL DEFAULT 'In Development',
  description TEXT NOT NULL,
  features TEXT[] NOT NULL DEFAULT '{}',
  tech_stack TEXT[] NOT NULL DEFAULT '{}',
  image_url TEXT,
  demo_url TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS overview TEXT;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS objectives TEXT[] NOT NULL DEFAULT '{}';
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS documentation_url TEXT;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS documentation_notes TEXT;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS repo_url TEXT;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS progress_percent INTEGER NOT NULL DEFAULT 0;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'projects_progress_percent_check'
  ) THEN
    ALTER TABLE public.projects
      ADD CONSTRAINT projects_progress_percent_check
      CHECK (progress_percent >= 0 AND progress_percent <= 100);
  END IF;
END $$;

INSERT INTO public.projects (slug, name, category, status, description, features, tech_stack, display_order, is_published)
VALUES
  (
    'strykr-ai-assistant',
    'Strykr AI Assistant',
    'Ongoing',
    'In Development',
    'A comprehensive business assistant capable of scheduling, email drafting, and data retrieval.',
    ARRAY['Natural Language Processing', 'Calendar Integration', 'Automated Drafting'],
    ARRAY['Next.js', 'LLMs', 'API Integrations'],
    1,
    TRUE
  ),
  (
    'documind-chatbot',
    'DocuMind Chatbot',
    'Upcoming',
    'Coming Soon',
    'Upload large PDFs or enterprise documents and instantly interact, summarize, and extract data.',
    ARRAY['Instant Summarization', 'Vector Search', 'Secure Storage'],
    ARRAY['Vector DB', 'LangChain', 'Python'],
    2,
    TRUE
  ),
  (
    'flowsight-analytics',
    'FlowSight Analytics',
    'Upcoming',
    'Planning Phase',
    'Real-time visual dashboards powered by predictive analytics to forecast business trends.',
    ARRAY['Predictive Modeling', 'Custom Reports', 'Real-Time Sync'],
    ARRAY['Analytics', 'Next.js', 'PostgreSQL'],
    3,
    TRUE
  )
ON CONFLICT (slug) DO NOTHING;

-- 3. Services
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT '⚡',
  description TEXT NOT NULL,
  features TEXT[] NOT NULL DEFAULT '{}',
  pricing_note TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.services (slug, title, icon, description, features, display_order, is_published)
VALUES
  (
    'ai-automation',
    'AI Automation',
    '🤖',
    'Custom intelligent workflows designed to reduce manual effort, eliminate human error, and accelerate business processes.',
    ARRAY['Workflow Optimization', 'Predictive Task Management', 'Automated Reporting'],
    1,
    TRUE
  ),
  (
    'saas-development',
    'SaaS Development',
    '☁️',
    'End-to-end development of scalable, cloud-based software platforms tailored to your specific enterprise requirements.',
    ARRAY['Multi-tenant Architecture', 'Subscription Management', 'Cloud Deployment'],
    2,
    TRUE
  ),
  (
    'web-development',
    'Web Development',
    '💻',
    'Modern, high-performance web applications built with the latest frameworks like Next.js and React.',
    ARRAY['Responsive Design', 'SEO Optimization', 'PWA Support'],
    3,
    TRUE
  ),
  (
    'ai-chatbots',
    'AI Chatbots',
    '💬',
    'Intelligent conversational agents utilizing LLMs to provide 24/7 customer support and internal knowledge retrieval.',
    ARRAY['Context-Aware Responses', 'Custom Knowledge Bases', 'Omnichannel Integration'],
    4,
    TRUE
  ),
  (
    'dashboard-systems',
    'Dashboard Systems',
    '📊',
    'Interactive analytics dashboards that provide real-time insights into your business metrics and operations.',
    ARRAY['Data Visualization', 'Real-Time Updates', 'Custom Metrics'],
    5,
    TRUE
  ),
  (
    'api-integrations',
    'API Integrations',
    '🔌',
    'Seamless integration of third-party services and legacy systems to create unified, connected architectures.',
    ARRAY['REST/GraphQL Support', 'Secure Authentication', 'High Throughput'],
    6,
    TRUE
  )
ON CONFLICT (slug) DO NOTHING;

-- 4. Career Opportunities
CREATE TABLE IF NOT EXISTS public.opportunities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  opportunity_type TEXT NOT NULL DEFAULT 'Internship' CHECK (opportunity_type IN ('Internship', 'Full-time', 'Part-time', 'Freelance', 'Other')),
  location TEXT NOT NULL DEFAULT 'Remote',
  description TEXT NOT NULL,
  requirements TEXT[] NOT NULL DEFAULT '{}',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.opportunities ADD COLUMN IF NOT EXISTS responsibilities TEXT[] NOT NULL DEFAULT '{}';
ALTER TABLE public.opportunities ADD COLUMN IF NOT EXISTS deadline DATE;
ALTER TABLE public.opportunities ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'Open';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'opportunities_status_check'
  ) THEN
    ALTER TABLE public.opportunities
      ADD CONSTRAINT opportunities_status_check
      CHECK (status IN ('Open', 'Closed', 'On Hold'));
  END IF;
END $$;

INSERT INTO public.opportunities (slug, title, opportunity_type, location, description, requirements, is_active, status, display_order)
VALUES
  (
    'frontend-developer-intern',
    'Frontend Developer Intern',
    'Internship',
    'Remote',
    'Work with Next.js and React to build beautiful, responsive user interfaces for our upcoming SaaS products.',
    ARRAY['HTML, CSS, TypeScript', 'React / Next.js fundamentals', 'Responsive UI mindset'],
    TRUE,
    'Open',
    1
  ),
  (
    'ai-engineer-intern',
    'AI Engineer Intern',
    'Internship',
    'Hybrid / Remote',
    'Help develop and train local machine learning models and integrate LLM APIs into our automation pipelines.',
    ARRAY['Python & ML fundamentals', 'API integration experience', 'Interest in LLMs and automation'],
    TRUE,
    'Open',
    2
  ),
  (
    'product-design-intern',
    'Product Design Intern',
    'Internship',
    'Remote',
    'Create stunning UI/UX designs, wireframes, and prototypes for our suite of AI tools.',
    ARRAY['Figma or UI prototyping tools', 'Clean visual hierarchy', 'User-centric design approach'],
    TRUE,
    'Open',
    3
  )
ON CONFLICT (slug) DO NOTHING;

-- 5. Events
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  event_type TEXT NOT NULL DEFAULT 'Announcement',
  event_date TIMESTAMPTZ,
  location TEXT NOT NULL DEFAULT 'Online',
  description TEXT NOT NULL,
  registration_url TEXT,
  image_url TEXT,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Latest Updates / Company Announcements
CREATE TABLE IF NOT EXISTS public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  body TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Update',
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Blog Posts
CREATE TABLE IF NOT EXISTS public.blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Engineering',
  cover_image_url TEXT,
  read_time TEXT NOT NULL DEFAULT '5 min read',
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.blog_posts (title, slug, excerpt, content, category, read_time, is_published, published_at)
VALUES
  (
    'The Future of AI Automation in Enterprise',
    'future-of-ai-automation-in-enterprise',
    'How large language models are transforming traditional workflows and enabling true business automation.',
    'How large language models are transforming traditional workflows and enabling true business automation across operations, support, and internal knowledge systems.',
    'Artificial Intelligence',
    '5 min read',
    TRUE,
    '2026-08-15T00:00:00Z'
  ),
  (
    'Building Scalable SaaS Architectures',
    'building-scalable-saas-architectures',
    'Deep dive into our technology stack and how we design our platforms for infinite scalability.',
    'Deep dive into our technology stack and how we design cloud-native platforms with reliable APIs, database security, and responsive interfaces.',
    'Engineering',
    '8 min read',
    TRUE,
    '2026-08-10T00:00:00Z'
  ),
  (
    'Why Student-Led Startups are Driving Innovation',
    'why-student-led-startups-are-driving-innovation',
    'The unique advantages of having a team built entirely of passionate students pushing the boundaries.',
    'The unique advantages of having a team built of passionate student builders rapidly experimenting, learning, and shipping real-world AI solutions.',
    'Company',
    '4 min read',
    TRUE,
    '2026-08-05T00:00:00Z'
  )
ON CONFLICT (slug) DO NOTHING;

-- 8. Contact Enquiries
CREATE TABLE IF NOT EXISTS public.enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  organization TEXT,
  category TEXT NOT NULL DEFAULT 'General' CHECK (category IN ('General', 'Project', 'Service', 'Collaboration', 'Recruitment')),
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'New',
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.enquiries DROP CONSTRAINT IF EXISTS enquiries_status_check;
ALTER TABLE public.enquiries
  ADD CONSTRAINT enquiries_status_check
  CHECK (status IN ('New', 'In Review', 'Replied', 'Archived', 'Closed'));

-- 9. Career / Joining Applications
CREATE TABLE IF NOT EXISTS public.applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id UUID REFERENCES public.opportunities(id) ON DELETE SET NULL,
  role_title TEXT NOT NULL,
  opportunity_type TEXT NOT NULL DEFAULT 'Internship',
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  college_or_org TEXT,
  portfolio_url TEXT,
  cover_note TEXT,
  resume_path TEXT,
  resume_filename TEXT,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Shortlisted', 'Interview', 'Accepted', 'Rejected')),
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Newsletter Subscriptions (existing waitlist_subscribers table preserved + upgraded)
CREATE TABLE IF NOT EXISTS public.waitlist_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  source TEXT NOT NULL DEFAULT 'website',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.waitlist_subscribers ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'subscribed';
ALTER TABLE public.waitlist_subscribers ADD COLUMN IF NOT EXISTS unsubscribe_token UUID NOT NULL DEFAULT gen_random_uuid();
ALTER TABLE public.waitlist_subscribers ADD COLUMN IF NOT EXISTS unsubscribed_at TIMESTAMPTZ;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'waitlist_subscribers_status_check'
  ) THEN
    ALTER TABLE public.waitlist_subscribers
      ADD CONSTRAINT waitlist_subscribers_status_check
      CHECK (status IN ('subscribed', 'unsubscribed'));
  END IF;
END $$;

-- 11. Project Waitlist Registrations (linked to projects)
CREATE TABLE IF NOT EXISTS public.project_waitlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  project_name TEXT NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  organization TEXT,
  use_case TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'invited', 'archived')),
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_project_waitlist_proj_email
  ON public.project_waitlist (project_id, lower(email))
  WHERE project_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_project_waitlist_name_email
  ON public.project_waitlist (lower(project_name), lower(email))
  WHERE project_id IS NULL;

-- 12. Employees, Tasks & Submissions
CREATE TABLE IF NOT EXISTS public.employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role_title TEXT NOT NULL DEFAULT 'Team Member',
  department TEXT NOT NULL DEFAULT 'Engineering',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.employee_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  instructions TEXT,
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'ongoing', 'submitted', 'completed')),
  deadline DATE,
  admin_feedback TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.task_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES public.employee_tasks(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  notes TEXT NOT NULL,
  file_path TEXT,
  file_name TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Employee Helper Functions for RLS
CREATE OR REPLACE FUNCTION public.current_employee_id()
RETURNS UUID
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT e.id
  FROM public.employees e
  WHERE e.is_active = TRUE
    AND (
      (auth.uid() IS NOT NULL AND e.user_id = auth.uid())
      OR lower(e.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_strykr_employee()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.current_employee_id() IS NOT NULL;
$$;

-- 13. Enable Row Level Security (RLS) on all tables
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.waitlist_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_waitlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_submissions ENABLE ROW LEVEL SECURITY;

-- Public Read Policies
DROP POLICY IF EXISTS "Public read published projects" ON public.projects;
CREATE POLICY "Public read published projects" ON public.projects
  FOR SELECT USING (is_published = TRUE OR public.is_strykr_admin());

DROP POLICY IF EXISTS "Public read published services" ON public.services;
CREATE POLICY "Public read published services" ON public.services
  FOR SELECT USING (is_published = TRUE OR public.is_strykr_admin());

DROP POLICY IF EXISTS "Public read active opportunities" ON public.opportunities;
CREATE POLICY "Public read active opportunities" ON public.opportunities
  FOR SELECT USING ((is_active = TRUE AND status = 'Open') OR public.is_strykr_admin());

DROP POLICY IF EXISTS "Public read published events" ON public.events;
CREATE POLICY "Public read published events" ON public.events
  FOR SELECT USING (is_published = TRUE OR public.is_strykr_admin());

DROP POLICY IF EXISTS "Public read published announcements" ON public.announcements;
CREATE POLICY "Public read published announcements" ON public.announcements
  FOR SELECT USING (is_published = TRUE OR public.is_strykr_admin() OR public.is_strykr_employee());

DROP POLICY IF EXISTS "Public read published blog posts" ON public.blog_posts;
CREATE POLICY "Public read published blog posts" ON public.blog_posts
  FOR SELECT USING (is_published = TRUE OR public.is_strykr_admin());

-- Admin Full Access Policies
DROP POLICY IF EXISTS "Admin manage admin_users" ON public.admin_users;
CREATE POLICY "Admin manage admin_users" ON public.admin_users
  FOR ALL USING (public.is_strykr_admin()) WITH CHECK (public.is_strykr_admin());

DROP POLICY IF EXISTS "Admin manage projects" ON public.projects;
CREATE POLICY "Admin manage projects" ON public.projects
  FOR ALL USING (public.is_strykr_admin()) WITH CHECK (public.is_strykr_admin());

DROP POLICY IF EXISTS "Admin manage services" ON public.services;
CREATE POLICY "Admin manage services" ON public.services
  FOR ALL USING (public.is_strykr_admin()) WITH CHECK (public.is_strykr_admin());

DROP POLICY IF EXISTS "Admin manage opportunities" ON public.opportunities;
CREATE POLICY "Admin manage opportunities" ON public.opportunities
  FOR ALL USING (public.is_strykr_admin()) WITH CHECK (public.is_strykr_admin());

DROP POLICY IF EXISTS "Admin manage events" ON public.events;
CREATE POLICY "Admin manage events" ON public.events
  FOR ALL USING (public.is_strykr_admin()) WITH CHECK (public.is_strykr_admin());

DROP POLICY IF EXISTS "Admin manage announcements" ON public.announcements;
CREATE POLICY "Admin manage announcements" ON public.announcements
  FOR ALL USING (public.is_strykr_admin()) WITH CHECK (public.is_strykr_admin());

DROP POLICY IF EXISTS "Admin manage blog posts" ON public.blog_posts;
CREATE POLICY "Admin manage blog posts" ON public.blog_posts
  FOR ALL USING (public.is_strykr_admin()) WITH CHECK (public.is_strykr_admin());

DROP POLICY IF EXISTS "Admin manage enquiries" ON public.enquiries;
CREATE POLICY "Admin manage enquiries" ON public.enquiries
  FOR ALL USING (public.is_strykr_admin()) WITH CHECK (public.is_strykr_admin());

DROP POLICY IF EXISTS "Admin manage applications" ON public.applications;
CREATE POLICY "Admin manage applications" ON public.applications
  FOR ALL USING (public.is_strykr_admin()) WITH CHECK (public.is_strykr_admin());

DROP POLICY IF EXISTS "Admin manage waitlist" ON public.waitlist_subscribers;
CREATE POLICY "Admin manage waitlist" ON public.waitlist_subscribers
  FOR ALL USING (public.is_strykr_admin()) WITH CHECK (public.is_strykr_admin());

DROP POLICY IF EXISTS "Admin manage project_waitlist" ON public.project_waitlist;
CREATE POLICY "Admin manage project_waitlist" ON public.project_waitlist
  FOR ALL USING (public.is_strykr_admin()) WITH CHECK (public.is_strykr_admin());

DROP POLICY IF EXISTS "Admin manage employees" ON public.employees;
CREATE POLICY "Admin manage employees" ON public.employees
  FOR ALL USING (public.is_strykr_admin()) WITH CHECK (public.is_strykr_admin());

DROP POLICY IF EXISTS "Admin manage employee_tasks" ON public.employee_tasks;
CREATE POLICY "Admin manage employee_tasks" ON public.employee_tasks
  FOR ALL USING (public.is_strykr_admin()) WITH CHECK (public.is_strykr_admin());

DROP POLICY IF EXISTS "Admin manage task_submissions" ON public.task_submissions;
CREATE POLICY "Admin manage task_submissions" ON public.task_submissions
  FOR ALL USING (public.is_strykr_admin()) WITH CHECK (public.is_strykr_admin());

-- Employee Scoped Access Policies (own records only)
DROP POLICY IF EXISTS "Employee read own profile" ON public.employees;
CREATE POLICY "Employee read own profile" ON public.employees
  FOR SELECT USING (id = public.current_employee_id());

DROP POLICY IF EXISTS "Employee read own tasks" ON public.employee_tasks;
CREATE POLICY "Employee read own tasks" ON public.employee_tasks
  FOR SELECT USING (employee_id = public.current_employee_id());

DROP POLICY IF EXISTS "Employee update own task status" ON public.employee_tasks;
CREATE POLICY "Employee update own task status" ON public.employee_tasks
  FOR UPDATE USING (employee_id = public.current_employee_id())
  WITH CHECK (employee_id = public.current_employee_id());

DROP POLICY IF EXISTS "Employee read own submissions" ON public.task_submissions;
CREATE POLICY "Employee read own submissions" ON public.task_submissions
  FOR SELECT USING (employee_id = public.current_employee_id());

DROP POLICY IF EXISTS "Employee insert own submissions" ON public.task_submissions;
CREATE POLICY "Employee insert own submissions" ON public.task_submissions
  FOR INSERT WITH CHECK (employee_id = public.current_employee_id());

-- 14. Private Storage Buckets ('resumes' & 'deliverables')
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'resumes',
  'resumes',
  FALSE,
  5242880,
  ARRAY[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'deliverables',
  'deliverables',
  FALSE,
  10485760,
  ARRAY[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/zip',
    'application/x-zip-compressed',
    'text/plain',
    'text/markdown',
    'image/png',
    'image/jpeg'
  ]
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Admin read resumes" ON storage.objects;
CREATE POLICY "Admin read resumes" ON storage.objects
  FOR SELECT USING (bucket_id = 'resumes' AND public.is_strykr_admin());

DROP POLICY IF EXISTS "Admin delete resumes" ON storage.objects;
CREATE POLICY "Admin delete resumes" ON storage.objects
  FOR DELETE USING (bucket_id = 'resumes' AND public.is_strykr_admin());

DROP POLICY IF EXISTS "Admin manage deliverables" ON storage.objects;
CREATE POLICY "Admin manage deliverables" ON storage.objects
  FOR ALL USING (bucket_id = 'deliverables' AND public.is_strykr_admin())
  WITH CHECK (bucket_id = 'deliverables' AND public.is_strykr_admin());

DROP POLICY IF EXISTS "Employee read own deliverables" ON storage.objects;
CREATE POLICY "Employee read own deliverables" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'deliverables'
    AND public.is_strykr_employee()
    AND (storage.foldername(name))[1] = public.current_employee_id()::text
  );

DROP POLICY IF EXISTS "Employee upload own deliverables" ON storage.objects;
CREATE POLICY "Employee upload own deliverables" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'deliverables'
    AND public.is_strykr_employee()
    AND (storage.foldername(name))[1] = public.current_employee_id()::text
  );
