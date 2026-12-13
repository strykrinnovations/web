import styles from "./contact.module.css";
import Link from "next/link";
import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Contact Us",
  description:
    "Contact Strykr Innovations for AI automation, SaaS development, startup collaboration, general enquiries, or recruitment.",
  path: "/contact",
});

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
            <a href="mailto:contact@strykr.dpdns.org" className="btn btn-secondary">Email Team Strykr</a>
          </div>
        </div>
      </section>

      {/* Contact Cards Section */}
      <section className={styles.contactCardsSection}>
        <div className="container">
          <div className={styles.contactGrid}>
            <div className={styles.supportCardPrimary}>
              <div className={styles.cardHeader}>
                <span className={styles.icon} aria-hidden="true">📧</span>
                <span className={styles.badge}>Official Email Channels</span>
              </div>
              <h3>Direct Strykr Innovations Contacts</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                <div>
                  <strong>General Contact:</strong>{" "}
                  <a href="mailto:contact@strykr.dpdns.org" className={styles.emailLink}>
                    contact@strykr.dpdns.org
                  </a>
                </div>
                <div>
                  <strong>Information Enquiries:</strong>{" "}
                  <a href="mailto:info@strykr.dpdns.org" className={styles.emailLink}>
                    info@strykr.dpdns.org
                  </a>
                </div>
                <div>
                  <strong>Hiring &amp; Recruitment:</strong>{" "}
                  <a href="mailto:hr@strykr.dpdns.org" className={styles.emailLink}>
                    hr@strykr.dpdns.org
                  </a>
                </div>
              </div>
            </div>

            <div className={styles.infoCardsGrid}>
              <div className={styles.infoCard}>
                <span className={styles.icon} aria-hidden="true">📧</span>
                <h4>General Contact</h4>
                <a href="mailto:contact@strykr.dpdns.org" className={styles.cardLink}>
                  contact@strykr.dpdns.org
                </a>
              </div>
              <div className={styles.infoCard}>
                <span className={styles.icon} aria-hidden="true">ℹ️</span>
                <h4>Information Enquiries</h4>
                <a href="mailto:info@strykr.dpdns.org" className={styles.cardLink}>
                  info@strykr.dpdns.org
                </a>
              </div>
              <div className={styles.infoCard}>
                <span className={styles.icon} aria-hidden="true">💼</span>
                <h4>Hiring &amp; Recruitment</h4>
                <a href="mailto:hr@strykr.dpdns.org" className={styles.cardLink}>
                  hr@strykr.dpdns.org
                </a>
              </div>
              <div className={styles.infoCard}>
                <span className={styles.icon} aria-hidden="true">🔗</span>
                <h4>Connect</h4>
                <div className={styles.socialLinks}>
                  <a
                    href="https://www.linkedin.com/company/stryker-innovations/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    LinkedIn
                  </a>
                  <a href="mailto:contact@strykr.dpdns.org">
                    Email
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Direct Enquiry Form */}
      <section id="contact-form" className={styles.formSection}>
        <div className="container">
          <div className={styles.formContainer}>
            <div className="text-center" style={{ marginBottom: "2rem" }}>
              <h2>Contact Strykr</h2>
              <p>
                Fill out the form below to send your enquiry directly to our team, or email{" "}
                <a
                  href="mailto:contact@strykr.dpdns.org"
                  style={{ color: "var(--color-accent-blue)", fontWeight: 600 }}
                >
                  contact@strykr.dpdns.org
                </a>.
              </p>
            </div>

            <ContactForm />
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
              <p>
                Our typical response time is within 24 hours. For urgent enquiries, reach us directly at{" "}
                <a href="mailto:contact@strykr.dpdns.org" style={{ color: "var(--color-accent-blue)" }}>
                  contact@strykr.dpdns.org
                </a>{" "}
                or{" "}
                <a href="mailto:info@strykr.dpdns.org" style={{ color: "var(--color-accent-blue)" }}>
                  info@strykr.dpdns.org
                </a>.
              </p>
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
              <summary>How do we collaborate with your team?</summary>
              <p>We work seamlessly with founders, businesses, and creators online through structured project milestones and direct email communication.</p>
            </details>
            <details className={styles.faqItem}>
              <summary>Can students join Strykr?</summary>
              <p>
                Yes! We are a student-led startup and regularly open positions for passionate student developers and designers. Check our{" "}
                <Link href="/join-us" style={{ color: "var(--color-accent-blue)" }}>Join Us</Link>{" "}
                or{" "}
                <Link href="/careers" style={{ color: "var(--color-accent-blue)" }}>Careers</Link>{" "}
                page, or email{" "}
                <a href="mailto:hr@strykr.dpdns.org" style={{ color: "var(--color-accent-blue)" }}>
                  hr@strykr.dpdns.org
                </a>.
              </p>
            </details>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className={styles.ctaBanner}>
        <div className="container text-center">
          <h2>Ready to turn your idea into reality?</h2>
          <a
            href="mailto:contact@strykr.dpdns.org"
            className="btn btn-primary"
            style={{ marginTop: "1.5rem" }}
          >
            Email contact@strykr.dpdns.org
          </a>
        </div>
      </section>
    </div>
  );
}
