import styles from "./join.module.css";
import Link from "next/link";
import Image from "next/image";

export default function JoinUs() {
  const whyJoin = [
    { title: "Startup Experience", icon: "🚀", description: "Get hands-on experience building a real company from the ground up." },
    { title: "Real Projects", icon: "💻", description: "Work on platforms and tools that solve actual business problems." },
    { title: "Innovation Culture", icon: "🧠", description: "Experiment with the latest AI models and modern web frameworks." },
    { title: "Flexible Remote Work", icon: "🌍", description: "Contribute from anywhere in the world on your own schedule." },
    { title: "Portfolio Building", icon: "🎨", description: "Create case studies for your portfolio that showcase enterprise-grade work." },
    { title: "Leadership Opportunities", icon: "👑", description: "Take ownership of products and lead dedicated sub-teams." }
  ];

  const roles = [
    { title: "Frontend Developer", icon: "⚛️", description: "Build responsive UIs with Next.js & React." },
    { title: "Backend Developer", icon: "⚙️", description: "Design scalable APIs and database schemas." },
    { title: "AI/ML Engineer", icon: "🤖", description: "Integrate LLMs and train custom models." },
    { title: "UI/UX Designer", icon: "✨", description: "Craft intuitive user experiences and modern interfaces." },
    { title: "App Developer", icon: "📱", description: "Develop cross-platform mobile applications." },
    { title: "Marketing & Branding", icon: "📈", description: "Drive growth and shape our brand identity." },
    { title: "Content Creator", icon: "✍️", description: "Produce technical blogs and startup updates." },
    { title: "Startup Operations", icon: "📊", description: "Manage project workflows and team coordination." }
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
      <section className={styles.whyJoinSection}>
        <div className="container">
          <div className="text-center" style={{ marginBottom: "3rem" }}>
            <h2>Why Join Strykr</h2>
          </div>
          <div className={styles.grid3}>
            {whyJoin.map((item, index) => (
              <div key={index} className="card">
                <div className={styles.iconLarge}>{item.icon}</div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Culture */}
      <section className={styles.cultureSection}>
        <div className={`container ${styles.cultureContainer}`}>
          <div className={styles.cultureContent}>
            <h2>Team Culture</h2>
            <p className={styles.cultureText}>
              At Strykr, we believe in learning, building, experimenting, and growing together. We aren&apos;t just coding; we&apos;re crafting the future of automation in an open, inclusive, and highly collaborative environment.
            </p>
          </div>
          <div className={styles.cultureVisual}>
            <Image src="/team_culture.png" alt="Innovation Focused Team Culture" width={500} height={350} className={styles.cultureImage} />
          </div>
        </div>
      </section>

      {/* Open Roles */}
      <section id="open-roles" className={styles.rolesSection}>
        <div className="container">
          <div className="text-center" style={{ marginBottom: "3rem" }}>
            <h2>Open Roles</h2>
          </div>
          <div className={styles.grid4}>
            {roles.map((role, index) => (
              <div key={index} className={styles.roleCard}>
                <div className={styles.roleIcon}>{role.icon}</div>
                <h4>{role.title}</h4>
                <p>{role.description}</p>
                <Link href="#application-form" className={styles.applyLink}>Apply →</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Embedded Google Form */}
      <section id="application-form" className={styles.formSection}>
        <div className="container">
          <div className={styles.formContainer}>
            <div className="text-center" style={{ marginBottom: "2rem" }}>
              <h2>Submit Your Application</h2>
              <p>Ready to make an impact? Fill out the form below.</p>
            </div>
            <div className={styles.iframeWrapper}>
              <iframe 
                src="https://docs.google.com/forms/d/e/1FAIpQLSfOylDtcxyCmQf_EHd0KOITfeS6MICOlGjwCqdKYDeddJp1LQ/viewform?embedded=true" 
                width="100%" 
                height="800" 
                frameBorder="0" 
                marginHeight={0} 
                marginWidth={0}
                title="Join Team Strykr Form"
              >
                Loading…
              </iframe>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className={styles.ctaBanner}>
        <div className="container text-center">
          <h2>Ready to Build the Future With Us?</h2>
          <a href="https://forms.gle/5w2mcEu5q9R9YTJf9" target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ marginTop: "1.5rem" }}>Apply Now</a>
        </div>
      </section>
    </div>
  );
}
