import styles from "./blog.module.css";
import Link from "next/link";

export default function Blog() {
  const posts = [
    {
      title: "The Future of AI Automation in Enterprise",
      category: "Artificial Intelligence",
      date: "August 15, 2026",
      excerpt: "How large language models are transforming traditional workflows and enabling true business automation.",
      readTime: "5 min read"
    },
    {
      title: "Building Scalable SaaS Architectures",
      category: "Engineering",
      date: "August 10, 2026",
      excerpt: "Deep dive into our technology stack and how we design our platforms for infinite scalability.",
      readTime: "8 min read"
    },
    {
      title: "Why Student-Led Startups are Driving Innovation",
      category: "Company",
      date: "August 5, 2026",
      excerpt: "The unique advantages of having a team built entirely of passionate students pushing the boundaries.",
      readTime: "4 min read"
    }
  ];

  return (
    <div className={styles.blogPage}>
      <section className={styles.header}>
        <div className="container text-center">
          <h1 className="animate-fade-in">Insights & News</h1>
          <p className={`${styles.subtitle} animate-fade-in delay-100`}>
            Read the latest updates from our team on AI, SaaS, engineering, and startup culture.
          </p>
        </div>
      </section>

      <section className={styles.blogSection}>
        <div className={`container ${styles.blogContainer}`}>
          <div className={styles.postGrid}>
            {posts.map((post, index) => (
              <article key={index} className={styles.postCard}>
                <div className={styles.postImagePlaceholder}>
                  <span>Blog Image</span>
                </div>
                <div className={styles.postContent}>
                  <div className={styles.postMeta}>
                    <span className={styles.category}>{post.category}</span>
                    <span className={styles.dot}>•</span>
                    <span className={styles.date}>{post.date}</span>
                  </div>
                  <h2>{post.title}</h2>
                  <p className={styles.excerpt}>{post.excerpt}</p>
                  <div className={styles.postFooter}>
                    <span className={styles.readTime}>{post.readTime}</span>
                    <Link href="#" className={styles.readMore}>Read Article →</Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <aside className={styles.sidebar}>
            <div className={styles.sidebarWidget}>
              <h3>Categories</h3>
              <ul className={styles.categoryList}>
                <li><a href="#">Artificial Intelligence (12)</a></li>
                <li><a href="#">SaaS Platforms (8)</a></li>
                <li><a href="#">Engineering (15)</a></li>
                <li><a href="#">Company Culture (5)</a></li>
              </ul>
            </div>
            
            <div className={styles.sidebarWidget}>
              <h3>Subscribe</h3>
              <p>Get the latest articles delivered straight to your inbox.</p>
              <form className={styles.subscribeForm}>
                <input type="email" placeholder="Your email address" required />
                <button type="button" className="btn btn-primary">Subscribe</button>
              </form>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
