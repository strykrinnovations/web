import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPublicBlogPostBySlug, getPublicBlogPosts } from "@/lib/content";
import { createPageMetadata } from "@/lib/seo";
import styles from "../blog.module.css";

export const revalidate = 60;

export async function generateStaticParams() {
  const { items } = await getPublicBlogPosts();
  return items.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublicBlogPostBySlug(slug);
  if (!post) {
    return createPageMetadata({
      title: "Article Not Found",
      description: "Requested article was not found.",
      path: `/blog/${slug}`,
    });
  }
  return createPageMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
  });
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPublicBlogPostBySlug(slug);
  if (!post) {
    notFound();
  }

  return (
    <div className={styles.blogPage}>
      <section className={styles.header}>
        <div className="container" style={{ maxWidth: "820px" }}>
          <Link
            href="/blog"
            style={{
              display: "inline-block",
              marginBottom: "1.25rem",
              color: "var(--color-accent-blue-hover)",
              fontWeight: 600,
            }}
          >
            ← Back to Insights &amp; News
          </Link>
          <div className={styles.postMeta}>
            <span className={styles.category}>{post.category}</span>
            <span className={styles.dot}>•</span>
            <span className={styles.date}>{post.read_time}</span>
          </div>
          <h1>{post.title}</h1>
          <p className={styles.subtitle} style={{ margin: "1rem 0 0" }}>
            {post.excerpt}
          </p>
        </div>
      </section>

      <section className={styles.blogSection}>
        <div className="container" style={{ maxWidth: "820px" }}>
          <article className="card">
            {post.cover_image_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={post.cover_image_url}
                alt={post.title}
                style={{
                  width: "100%",
                  maxHeight: "360px",
                  objectFit: "cover",
                  borderRadius: "var(--radius-lg)",
                  marginBottom: "1.75rem",
                }}
              />
            )}
            <div style={{ whiteSpace: "pre-line", lineHeight: 1.85, fontSize: "1.06rem" }}>
              {post.content}
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
