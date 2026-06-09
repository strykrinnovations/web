import styles from "./contact.module.css";
import Link from "next/link";

export default function Contact() {
  return (
    <div className={styles.contactPage}>
      {/* Hero Section */}
      <section className={styles.header}>
        <div className="container text-center">
          <h1 className="animate-fade-in">Let&apos;s Build Something Amazing Together</h1>
          <p className={`${styles.subtitle} animate-fade-in delay-100`}>
            We help startups, businesses, and creators transform ideas into powerful digital solutions.
          </p>
          <div className={`${styles.heroActions} animate-fade-in delay-200`}>
            <Link href="#contact-form" className="btn btn-primary">Start Your Project</Link>
            <a href="https://forms.gle/MPB5RdYsWTdCsd3y6" target="_blank" rel="noopener noreferrer" className="btn btn-secondary">Schedule a Discussion</a>
          </div>
        </div>
      </section>

      {/* Contact Cards Section */}
      <section className={styles.contactCardsSection}>
        <div className="container">
          <div className={styles.contactGrid}>
            <div className={styles.supportCardPrimary}>
              <div className={styles.cardHeader}>
                <span className={styles.icon}>📧</span>
                <span className={styles.badge}>Priority Support</span>
              </div>
              <h3>Exclusive Customer & Chat Support Partner — Algo Allies</h3>
              <a href="mailto:algoalliess@gmail.com" className={styles.emailLink}>
                algoalliess@gmail.com
              </a>
            </div>

            <div className={styles.infoCardsGrid}>
              <div className={styles.infoCard}>
                <span className={styles.icon}>📞</span>
                <h4>Phone</h4>
                <p>+91 96XXXXXX02</p>
              </div>
              <div className={styles.infoCard}>
                <span className={styles.icon}>💬</span>
                <h4>WhatsApp</h4>
                <a href="https://wa.me/919462536902" target="_blank" rel="noopener noreferrer" style={{ color: "var(--color-text-muted)" }}>+91 9462536902</a>
              </div>
              <div className={styles.infoCard}>
                <span className={styles.icon}>📍</span>
                <h4>Location</h4>
                <p>Global Remote</p>
              </div>
              <div className={styles.infoCard}>
                <span className={styles.icon}>🔗</span>
                <h4>Socials</h4>
                <div className={styles.socialLinks}>
                  <a href="https://www.linkedin.com/company/stryker-innovations/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
                  <a href="https://www.instagram.com/strykrinnovations?igsh=OHlwazI3OHBjNW5z" target="_blank" rel="noopener noreferrer">Instagram</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Google Form Section */}
      <section id="contact-form" className={styles.formSection}>
        <div className="container">
          <div className={styles.formContainer}>
            <div className="text-center" style={{ marginBottom: "2rem" }}>
              <h2>Contact Strykr</h2>
              <p>Fill out the form below. If the form does not display (due to Google sign-in restrictions), please <a href="https://forms.gle/MPB5RdYsWTdCsd3y6" target="_blank" rel="noopener noreferrer" style={{ color: "var(--color-accent-blue)", fontWeight: "bold" }}>click here to open it directly</a>.</p>
            </div>
            <div className={styles.iframeWrapper}>
              <iframe 
                src="https://docs.google.com/forms/d/e/1FAIpQLSdp80W8xNPC41rFRzr7Gkre5jlLQEXUz3yjSrpTvVkWyuSyRw/viewform?embedded=true" 
                width="100%" 
                height="800" 
                frameBorder="0" 
                marginHeight={0} 
                marginWidth={0}
                title="Contact Strykr Google Form"
              >
                Loading…
              </iframe>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className={styles.faqSection}>
        <div className={`container ${styles.faqContainer}`}>
          <h2>Frequently Asked Questions</h2>
          <div className={styles.faqList}>
            <details className={styles.faqItem}>
              <summary>How quickly do you respond?</summary>
              <p>Our typical response time is within 24 hours. For urgent enterprise inquiries, our Algo Allies support team is available 24/7.</p>
            </details>
            <details className={styles.faqItem}>
              <summary>What services do you provide?</summary>
              <p>We provide end-to-end AI automation, custom SaaS platform development, web development, and intelligent chatbot integrations.</p>
            </details>
            <details className={styles.faqItem}>
              <summary>Can startups collaborate?</summary>
              <p>Absolutely! We love working with other startups and offering scalable development solutions tailored to early-stage growth.</p>
            </details>
            <details className={styles.faqItem}>
              <summary>Do you work remotely?</summary>
              <p>Yes, we are a global remote team, enabling us to collaborate with businesses and creators from anywhere in the world.</p>
            </details>
            <details className={styles.faqItem}>
              <summary>Can students join Strykr?</summary>
              <p>Yes! We are a student-led startup and regularly open positions for passionate student developers and designers. Check our Join Us page.</p>
            </details>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className={styles.ctaBanner}>
        <div className="container text-center">
          <h2>Ready to turn your idea into reality?</h2>
          <a href="https://forms.gle/MPB5RdYsWTdCsd3y6" target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ marginTop: "1.5rem" }}>Contact Team Strykr</a>
        </div>
      </section>
    </div>
  );
}
