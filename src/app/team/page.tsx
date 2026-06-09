import styles from "./team.module.css";

export default function Team() {
  const team = [
    { name: "John Doe", role: "Founder & CEO", initials: "JD" },
    { name: "Jane Smith", role: "Chief Technology Officer", initials: "JS" },
    { name: "Alex Johnson", role: "Lead AI Engineer", initials: "AJ" },
    { name: "Sarah Williams", role: "Product Designer", initials: "SW" },
    { name: "Mike Brown", role: "Full Stack Developer", initials: "MB" },
    { name: "Emily Davis", role: "Marketing Director", initials: "ED" }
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

      <section className={styles.teamSection}>
        <div className="container">
          <div className={styles.grid}>
            {team.map((member, index) => (
              <div key={index} className={styles.memberCard}>
                <div className={styles.avatarPlaceholder}>
                  {member.initials}
                </div>
                <h3>{member.name}</h3>
                <p className={styles.role}>{member.role}</p>
                <div className={styles.socials}>
                  <a href="#">LinkedIn</a>
                  <a href="#">Twitter</a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
