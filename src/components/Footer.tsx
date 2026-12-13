import Link from "next/link";
import Image from "next/image";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.footerGrid}`}>
        <div className={styles.brandSection}>
          <Link href="/" className={styles.logo}>
            <Image
              src="/logo.png"
              alt="Strykr Innovations Logo"
              width={40}
              height={40}
              className={styles.logoImage}
            />
            <span className={styles.logoText}>Strykr Innovations</span>
          </Link>
          <p className={styles.description}>
            Building Intelligent Technology for the Future. Empowering modern digital transformation through AI and automation.
          </p>
        </div>

        <div className={styles.linkGroup}>
          <h4 className={styles.groupTitle}>Quick Links</h4>
          <Link href="/contact" className={styles.link}>Contact Us</Link>
          <Link href="/careers" className={styles.link}>Careers</Link>
          <Link href="/events" className={styles.link}>Events &amp; Updates</Link>
          <Link href="/join-us" className={styles.link}>Join Team</Link>
          <Link href="/blog" className={styles.link}>Blog</Link>
          <Link href="/privacy" className={styles.link}>Privacy Policy</Link>
          <Link href="/terms" className={styles.link}>Terms &amp; Conditions</Link>
          <Link href="/unsubscribe" className={styles.link}>Unsubscribe</Link>
        </div>

        <div className={styles.linkGroup}>
          <h4 className={styles.groupTitle}>Contact &amp; Portals</h4>
          <div className={styles.supportBadge}>
            <span className={styles.supportLabel}>Official Channels</span>
            <a href="mailto:contact@strykr.dpdns.org" className={styles.supportEmail}>
              <span className={styles.gmailIcon} aria-hidden="true">📧</span>
              <span>contact@strykr.dpdns.org</span>
            </a>
            <a href="mailto:info@strykr.dpdns.org" className={styles.supportEmail}>
              <span className={styles.gmailIcon} aria-hidden="true">ℹ️</span>
              <span>info@strykr.dpdns.org</span>
            </a>
            <a href="mailto:hr@strykr.dpdns.org" className={styles.supportEmail}>
              <span className={styles.gmailIcon} aria-hidden="true">💼</span>
              <span>hr@strykr.dpdns.org</span>
            </a>
          </div>
          <div className={styles.portalLinks}>
            <Link href="/login" className={styles.link}>Login Dashboard</Link>
          </div>
        </div>
      </div>

      <div className={`container ${styles.bottomBar}`}>
        <p>&copy; {new Date().getFullYear()} Strykr Innovations. All rights reserved.</p>
        <div className={styles.socials}>
          <a
            href="https://www.linkedin.com/company/stryker-innovations/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
          >
            LinkedIn
          </a>
          <a href="mailto:contact@strykr.dpdns.org" aria-label="Email">
            Email
          </a>
        </div>
      </div>
    </footer>
  );
}
