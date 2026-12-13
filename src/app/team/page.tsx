import styles from "./team.module.css";
import type { Metadata } from "next";
import TiltSurface from "@/components/TiltSurface";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Team",
  description:
    "Meet the team behind Strykr Innovations—a diverse group of students and professionals shaping the future of AI.",
  path: "/team",
});

export default function Team() {
  const team = [
    { name: "John Doe", role: "Founder & CEO", initials: "JD" },
    { name: "Jane Smith", role: "Chief Technology Officer", initials: "JS" },
    { name: "Alex Johnson", role: "Lead AI Engineer", initials: "AJ" },
    { name: "Sarah Williams", role: "Product Designer", initials: "SW" },
    { name: "Mike Brown", role: "Full Stack Developer", initials: "MB" },
    { name: "Emily Davis", role: "Marketing Director", initials: "ED" },
  ];

  return (
    <div className={styles.teamPage}>
      <section className={styles.header}>
        <div className="container text-center">
          <h1 className="animate-fade-in">Meet the Team</h1>
          <p className={`${styles.subtitle} animate-fade-in delay-100`}>
            The innovative minds behind Strykr Innovations. A diverse group of students and professionals dedicated to shaping the future of AI.
          </p>
        </div>
      </section>

      <section className={styles.teamSection} data-reveal="true">
        <div className="container">
          <div className={styles.grid}>
            {team.map((member, index) => (
              <TiltSurface key={index} className={styles.memberCard} reveal>
                <div className={styles.avatarPlaceholder} aria-hidden="true">
                  {member.initials}
                </div>
                <h3>{member.name}</h3>
                <p className={styles.role}>{member.role}</p>
                <div className={styles.socials}>
                  <a href="#">LinkedIn</a>
                  <a href="#">Twitter</a>
                </div>
              </TiltSurface>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
