import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ProjectWaitlistForm from "@/components/ProjectWaitlistForm";
import { getPublicProjectBySlug, getPublicProjects } from "@/lib/content";
import { createPageMetadata } from "@/lib/seo";
import styles from "./projectDetail.module.css";

export const revalidate = 60;

export async function generateStaticParams() {
  const { items } = await getPublicProjects();
  return items.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublicProjectBySlug(slug);
  if (!project) {
    return createPageMetadata({
      title: "Project Not Found",
      description: "Requested Strykr Innovations project could not be found.",
      path: `/products/${slug}`,
    });
  }
  return createPageMetadata({
    title: project.name,
    description: project.description,
    path: `/products/${project.slug}`,
  });
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getPublicProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const hasProgress =
    typeof project.progress_percent === "number" && project.progress_percent > 0;
  const hasDocumentation = Boolean(
    project.documentation_notes || project.documentation_url || project.repo_url
  );

  return (
    <div className={styles.detailPage}>
      <section className={styles.header}>
        <div className="container">
          <Link href="/products" className={styles.backLink}>
            ← Back to Projects
          </Link>
          <div className={styles.badgeRow}>
            <span className={styles.statusBadge}>{project.status}</span>
            <span className={styles.categoryTag}>{project.category}</span>
          </div>
          <h1>{project.name}</h1>
          <p className={styles.subtitle}>{project.description}</p>

          <div className={styles.headerActions}>
            <Link href="#waitlist" className="btn btn-primary">
              Join Project Waitlist
            </Link>
            {project.demo_url && (
              <a
                href={project.demo_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                Open Live Demo
              </a>
            )}
            {project.documentation_url && (
              <a
                href={project.documentation_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                External Documentation
              </a>
            )}
            <Link href="/contact" className="btn btn-secondary">
              Discuss Project
            </Link>
          </div>
        </div>
      </section>

      <section className={styles.bodySection}>
        <div className={`container ${styles.layoutGrid}`}>
          <div className={styles.mainCol}>
            {project.image_url && (
              <div className={styles.cardBlock}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={project.image_url}
                  alt={project.name}
                  className={styles.heroImage}
                />
              </div>
            )}

            <div className={styles.cardBlock}>
              <h2>Project Overview</h2>
              <p>{project.overview || project.description}</p>
            </div>

            {project.objectives && project.objectives.length > 0 && (
              <div className={styles.cardBlock}>
                <h2>Project Objectives</h2>
                <ul className={styles.bulletList}>
                  {project.objectives.map((obj, idx) => (
                    <li key={idx}>• {obj}</li>
                  ))}
                </ul>
              </div>
            )}

            {project.features && project.features.length > 0 && (
              <div className={styles.cardBlock}>
                <h2>Key Capabilities &amp; Features</h2>
                <ul className={styles.bulletList}>
                  {project.features.map((feat, idx) => (
                    <li key={idx}>✓ {feat}</li>
                  ))}
                </ul>
              </div>
            )}

            {hasDocumentation && (
              <div className={styles.cardBlock}>
                <h2>Documentation &amp; Resources</h2>
                {project.documentation_notes && (
                  <p style={{ whiteSpace: "pre-line", marginBottom: "1.25rem" }}>
                    {project.documentation_notes}
                  </p>
                )}
                <div className={styles.linkRow}>
                  {project.documentation_url && (
                    <a
                      href={project.documentation_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary"
                    >
                      View Documentation
                    </a>
                  )}
                  {project.repo_url && (
                    <a
                      href={project.repo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary"
                    >
                      View Repository
                    </a>
                  )}
                  {project.demo_url && (
                    <a
                      href={project.demo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary"
                    >
                      Launch Demo
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>

          <aside className={styles.sideCol}>
            <div className={styles.cardBlock}>
              <h3>Project Snapshot</h3>
              <dl className={styles.metaList}>
                <div>
                  <dt>Stage</dt>
                  <dd>{project.category}</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>{project.status}</dd>
                </div>
                {hasProgress && (
                  <div>
                    <dt>Progress</dt>
                    <dd>
                      <span>{project.progress_percent}%</span>
                      <div className={styles.progressTrack} aria-hidden="true">
                        <div
                          className={styles.progressFill}
                          style={{ width: `${project.progress_percent}%` }}
                        />
                      </div>
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            {project.tech_stack && project.tech_stack.length > 0 && (
              <div className={styles.cardBlock}>
                <h3>Technology Stack</h3>
                <div className={styles.techRow}>
                  {project.tech_stack.map((tech, idx) => (
                    <span key={idx} className={styles.techPill}>
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </section>

      <section id="waitlist" className={styles.waitlistBand}>
        <div className="container" style={{ maxWidth: "780px" }}>
          <div className="text-center" style={{ marginBottom: "2rem" }}>
            <h2>Join the {project.name} Waitlist</h2>
            <p>
              Submit your details below to be notified about milestones, early access, or collaboration opportunities for {project.name}.
            </p>
          </div>
          <ProjectWaitlistForm
            fixedProject={{
              id: project.id.startsWith("fallback-") ? "" : project.id,
              name: project.name,
            }}
          />
        </div>
      </section>
    </div>
  );
}
