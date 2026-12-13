import styles from "./join.module.css";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import JoinApplicationBoard from "@/components/JoinApplicationBoard";
import TiltSurface from "@/components/TiltSurface";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Join Us",
  description:
    "Join Team Strykr and collaborate with student innovators building AI automation, SaaS platforms, and modern web applications.",
  path: "/join-us",
});

export default function JoinUs() {
  const whyJoin = [
    { title: "Startup Experience", icon: "🚀", description: "Get hands-on experience building a real company from the ground up." },
    { title: "Real Projects", icon: "💻", description: "Work on platforms and tools that solve actual business problems." },
    { title: "Innovation Culture", icon: "🧠", description: "Experiment with the latest AI models and modern web frameworks." },
    { title: "Flexible Remote Work", icon: "🌍", description: "Contribute from anywhere in the world on your own schedule." },
    { title: "Portfolio Building", icon: "🎨", description: "Create case studies for your portfolio that showcase enterprise-grade work." },
    { title: "Leadership Opportunities", icon: "👑", description: "Take ownership of products and lead dedicated sub-teams." },
  ];

  const roles = [
    { title: "Frontend Developer", icon: "⚛️", description: "Build responsive UIs with Next.js & React." },
    { title: "Backend Developer", icon: "⚙️", description: "Design scalable APIs and database schemas." },
    { title: "AI/ML Engineer", icon: "🤖", description: "Integrate LLMs and train custom models." },
    { title: "UI/UX Designer", icon: "✨", description: "Craft intuitive user experiences and modern interfaces." },
    { title: "App Developer", icon: "📱", description: "Develop cross-platform mobile applications." },
    { title: "Marketing & Branding", icon: "📈", description: "Drive growth and shape our brand identity." },
    { title: "Content Creator", icon: "✍️", description: "Produce technical blogs and startup updates." },
    { title: "Startup Operations", icon: "📊", description: "Manage project workflows and team coordination." },
  ];

  return (
    <div className={styles.joinPage}>
      {/* Hero Section */}
      <section className={styles.header}>
        <div className="container text-center">
          <h1 className="animate-fade-in">Join Team Strykr</h1>
          <p className={`${styles.subtitle} animate-fade-in delay-100`}>
            Work with passionate innovators building impactful technology and real-world solutions.
          </p>
          <div className={`${styles.heroActions} animate-fade-in delay-200`}>
            <Link href="#application-form" className="btn btn-primary">Apply Now</Link>
            <Link href="#open-roles" className="btn btn-secondary">Explore Opportunities</Link>
          </div>
        </div>
      </section>

      {/* Why Join Strykr */}
      <section className={styles.whyJoinSection} data-reveal="true">
        <div className="container">
          <div className="text-center" style={{ marginBottom: "2.5rem" }}>
            <h2>Why Join Strykr</h2>
          </div>
          <div className={styles.grid3}>
            {whyJoin.map((item, index) => (
              <TiltSurface key={index} className="card" reveal>
                <div className={styles.iconLarge} aria-hidden="true">{item.icon}</div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </TiltSurface>
            ))}
          </div>
        </div>
      </section>

      {/* Team Culture */}
      <section className={styles.cultureSection} data-reveal="true">
        <div className={`container ${styles.cultureContainer}`}>
          <div className={styles.cultureContent}>
            <h2>Team Culture</h2>
            <p className={styles.cultureText}>
              At Strykr, we believe in learning, building, experimenting, and growing together. We aren&apos;t just coding; we&apos;re crafting the future of automation in an open, inclusive, and highly collaborative environment.
            </p>
          </div>
          <div className={styles.cultureVisual}>
            <Image
              src="/team_culture.png"
              alt="Innovation Focused Team Culture"
              width={500}
              height={350}
              className={styles.cultureImage}
            />
          </div>
        </div>
      </section>

      <JoinApplicationBoard roles={roles} />

      {/* Final CTA */}
      <section className={styles.ctaBanner}>
        <div className="container text-center">
          <h2>Ready to Build the Future With Us?</h2>
          <Link
            href="#application-form"
            className="btn btn-primary"
            style={{ marginTop: "1.5rem" }}
          >
            Apply Now
          </Link>
        </div>
      </section>
    </div>
  );
}
