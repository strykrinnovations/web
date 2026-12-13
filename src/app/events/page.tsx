import Link from "next/link";
import type { Metadata } from "next";
import TiltSurface from "@/components/TiltSurface";
import { getPublicAnnouncements, getPublicEvents } from "@/lib/content";
import { createPageMetadata } from "@/lib/seo";
import styles from "./events.module.css";

export const revalidate = 60;

export const metadata: Metadata = createPageMetadata({
  title: "Events & Latest Updates",
  description:
    "Stay updated with upcoming workshops, launches, company announcements, and latest updates from Strykr Innovations.",
  path: "/events",
});

function formatDate(value?: string | null): string {
  if (!value) return "Recent Update";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default async function EventsPage() {
  const [{ items: events }, { items: announcements }] = await Promise.all([
    getPublicEvents(),
    getPublicAnnouncements(),
  ]);

  const hasContent = events.length > 0 || announcements.length > 0;

  return (
    <div className={styles.eventsPage}>
      <section className={styles.header}>
        <div className="container text-center">
          <h1 className="animate-fade-in">Events &amp; Latest Updates</h1>
          <p className={`${styles.subtitle} animate-fade-in delay-100`}>
            Workshops, product updates, and official announcements from Strykr Innovations.
          </p>
        </div>
      </section>

      <section className={styles.eventsSection} data-reveal="true">
        <div className="container">
          {!hasContent ? (
            <div className={styles.emptyCard}>
              <h2>No Upcoming Events or Updates Announced Yet</h2>
              <p>
                We will post upcoming sessions, launches, and company announcements here as soon as they are published.
              </p>
              <div className={styles.emptyActions}>
                <Link href="/contact" className="btn btn-primary">
                  Contact Team Strykr
                </Link>
                <Link href="/products" className="btn btn-secondary">
                  Explore Projects
                </Link>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "3.5rem" }}>
              {announcements.length > 0 && (
                <div>
                  <h2 style={{ marginBottom: "1.5rem" }}>Latest Updates &amp; Announcements</h2>
                  <div className={styles.grid}>
                    {announcements.map((item) => (
                      <TiltSurface key={item.id} className={styles.eventCard} reveal>
                        <article style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
                          <div className={styles.metaRow}>
                            <span className={styles.typeBadge}>{item.category}</span>
                            <span className={styles.dateText}>
                              {formatDate(item.published_at || item.created_at)}
                            </span>
                          </div>
                          <h3>{item.title}</h3>
                          <p style={{ fontWeight: 600, marginBottom: "0.65rem" }}>{item.summary}</p>
                          <p className={styles.description} style={{ whiteSpace: "pre-line" }}>
                            {item.body}
                          </p>
                        </article>
                      </TiltSurface>
                    ))}
                  </div>
                </div>
              )}

              {events.length > 0 && (
                <div>
                  <h2 style={{ marginBottom: "1.5rem" }}>Events</h2>
                  <div className={styles.grid}>
                    {events.map((item) => (
                      <TiltSurface key={item.id} className={styles.eventCard} reveal>
                        <article style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
                          <div className={styles.metaRow}>
                            <span className={styles.typeBadge}>{item.event_type}</span>
                            <span className={styles.dateText}>
                              {formatDate(item.event_date)}
                            </span>
                          </div>
                          <h3>{item.title}</h3>
                          <p className={styles.location}>📍 {item.location}</p>
                          <p className={styles.description}>{item.description}</p>
                          {item.registration_url && (
                            <a
                              href={item.registration_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-primary"
                            >
                              Register / Learn More
                            </a>
                          )}
                        </article>
                      </TiltSurface>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
