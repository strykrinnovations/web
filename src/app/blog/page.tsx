import styles from "./blog.module.css";
import Link from "next/link";
import type { Metadata } from "next";
import WaitlistForm from "@/components/WaitlistForm";
import TiltSurface from "@/components/TiltSurface";
import { getPublicBlogPosts } from "@/lib/content";
import { createPageMetadata } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = createPageMetadata({
  title: "Blog & Insights",
  description:
    "Read the latest insights from Strykr Innovations on AI automation, SaaS architectures, engineering, and startup culture.",
  path: "/blog",
});

function formatBlogDate(value?: string | null): string {
  if (!value) return "Recent";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default async function Blog() {
  const { items: posts } = await getPublicBlogPosts();

  const categoryCounts = posts.reduce<Record<string, number>>((acc, post) => {
    const key = post.category || "General";
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className={styles.blogPage}>
      <section className={styles.header}>
        <div className="container text-center">
          <h1 className="animate-fade-in">Insights &amp; News</h1>
          <p className={`${styles.subtitle} animate-fade-in delay-100`}>
            Read the latest updates from our team on AI, SaaS, engineering, and startup culture.
          </p>
        </div>
      </section>

      <section className={styles.blogSection} data-reveal="true">
        <div className={`container ${styles.blogContainer}`}>
          <div className={styles.postGrid}>
            {posts.map((post) => (
              <TiltSurface key={post.id} className={styles.postCard} maxTiltDeg={2.5} liftPx={4} reveal>
                <article>
                {post.cover_image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={post.cover_image_url}
                    alt={post.title}
                    style={{ width: "100%", height: "220px", objectFit: "cover" }}
                  />
                ) : (
                  <div className={styles.postImagePlaceholder}>
                    <span>{post.category}</span>
                  </div>
                )}
                <div className={styles.postContent}>
                  <div className={styles.postMeta}>
                    <span className={styles.category}>{post.category}</span>
                    <span className={styles.dot} aria-hidden="true">•</span>
                    <span className={styles.date}>
                      {formatBlogDate(post.published_at || post.created_at)}
                    </span>
                  </div>
                  <h2>
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h2>
                  <p className={styles.excerpt}>{post.excerpt}</p>
                  <div className={styles.postFooter}>
                    <span className={styles.readTime}>{post.read_time}</span>
                    <Link href={`/blog/${post.slug}`} className={styles.readMore}>
                      Read Article →
                    </Link>
                  </div>
                </div>
                </article>
              </TiltSurface>
            ))}
          </div>

          <aside className={styles.sidebar}>
            <div className={styles.sidebarWidget}>
              <h3>Categories</h3>
              <ul className={styles.categoryList}>
                {Object.entries(categoryCounts).map(([cat, count]) => (
                  <li key={cat}>
                    <span style={{ color: "var(--color-text-muted)" }}>
                      {cat} ({count})
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className={styles.sidebarWidget}>
              <h3>Subscribe</h3>
              <p>Get the latest articles delivered straight to your inbox.</p>
              <WaitlistForm
                formClassName={styles.subscribeForm}
                variant="sidebar"
              />
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
