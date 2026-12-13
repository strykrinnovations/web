import styles from "./careers.module.css";
import type { Metadata } from "next";
import CareersBoard from "@/components/CareersBoard";
import { getPublicOpportunities } from "@/lib/content";
import { createPageMetadata } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = createPageMetadata({
  title: "Careers",
  description:
    "Explore internship, full-time, part-time, and freelance opportunities at Strykr Innovations, a student-led AI and automation startup.",
  path: "/careers",
});

export default async function Careers() {
  const { items: opportunities } = await getPublicOpportunities();

  return (
    <div className={styles.careersPage}>
      <section className={styles.header}>
        <div className="container text-center">
          <h1 className="animate-fade-in">Join Strykr Innovations</h1>
          <p className={`${styles.subtitle} animate-fade-in delay-100`}>
            Be part of a dynamic, student-led startup pushing the boundaries of AI and automation.
          </p>
        </div>
      </section>

      <section className={styles.culture}>
        <div className={`container ${styles.cultureContainer}`}>
          <div className={styles.cultureContent}>
            <h2>Our Culture</h2>
            <p>
              We foster an environment of relentless learning and rapid innovation. As a student-led company, we value fresh perspectives, bold ideas, and the courage to tackle complex problems.
            </p>
            <ul className={styles.benefitsList}>
              <li>✓ Flexible Remote Work</li>
              <li>✓ Hands-on AI Experience</li>
              <li>✓ Mentorship &amp; Growth</li>
              <li>✓ Collaborative Environment</li>
            </ul>
          </div>
          <div className={styles.cultureVisual}>
            <div className={styles.imagePlaceholder}>
              <span>Startup Culture</span>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.openings}>
        <div className="container">
          <h2 className="text-center" style={{ marginBottom: "2rem" }}>Open Positions</h2>
          <CareersBoard opportunities={opportunities} />
        </div>
      </section>
    </div>
  );
}
