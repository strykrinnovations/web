import styles from "./technology.module.css";
import type { Metadata } from "next";
import TiltSurface from "@/components/TiltSurface";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Technology Stack",
  description:
    "Explore the modern, scalable AI, backend, and cloud architecture powering Strykr Innovations.",
  path: "/technology",
});

export default function Technology() {
  const stack = [
    {
      category: "Frontend & UI",
      items: ["Next.js (App Router)", "React 18", "Vanilla CSS Modules", "Framer Motion (Planned)"],
    },
    {
      category: "Backend & APIs",
      items: ["Node.js", "Python (FastAPI)", "GraphQL", "RESTful Architecture"],
    },
    {
      category: "AI & Machine Learning",
      items: ["Custom LLMs", "OpenAI APIs", "Vector Databases (Pinecone)", "LangChain"],
    },
    {
      category: "Infrastructure & DevOps",
      items: ["AWS Cloud", "Docker", "Vercel Edge Network", "CI/CD Pipelines"],
    },
  ];

  return (
    <div className={styles.techPage}>
      <section className={styles.header}>
        <div className="container text-center">
          <h1 className="animate-fade-in">Our Technology Stack</h1>
          <p className={`${styles.subtitle} animate-fade-in delay-100`}>
            A glimpse into the modern, scalable, and secure architecture that powers Strykr Innovations.
          </p>
        </div>
      </section>

      <section className={styles.stackSection} data-reveal="true">
        <div className="container">
          <div className={styles.grid}>
            {stack.map((category, index) => (
              <TiltSurface key={index} className="card" reveal>
                <h3>{category.category}</h3>
                <ul className={styles.stackList}>
                  {category.items.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </TiltSurface>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.architecture} data-reveal="true">
        <div className="container">
          <div className="text-center" style={{ marginBottom: "2.5rem" }}>
            <h2>System Architecture</h2>
            <p>Designed for high availability, minimal latency, and robust security.</p>
          </div>
          <div className={styles.diagramPlaceholder}>
            <div className={styles.diagramBox}>Client Application</div>
            <div className={styles.arrow} aria-hidden="true">↓</div>
            <div className={styles.diagramBox}>API Gateway / Edge Network</div>
            <div className={styles.arrow} aria-hidden="true">↓</div>
            <div className={styles.diagramRow}>
              <div className={styles.diagramBox}>Microservices Backend</div>
              <div className={styles.diagramBox}>AI Inference Engine</div>
            </div>
            <div className={styles.arrow} aria-hidden="true">↓</div>
            <div className={styles.diagramRow}>
              <div className={styles.diagramBox}>Relational DB</div>
              <div className={styles.diagramBox}>Vector DB</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
