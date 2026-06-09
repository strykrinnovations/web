import Link from "next/link";
import Image from "next/image";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.footerGrid}`}>
        <div className={styles.brandSection}>
          <Link href="/" className={styles.logo}>
            <Image src="/logo.jpeg" alt="Strykr Innovations Logo" width={40} height={40} className={styles.logoImage} />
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
          <Link href="/join-us" className={styles.link}>Join Team</Link>
          <Link href="/privacy" className={styles.link}>Privacy Policy</Link>
          <Link href="/terms" className={styles.link}>Terms & Conditions</Link>
        </div>

        <div className={styles.linkGroup}>
          <h4 className={styles.groupTitle}>Support</h4>
          <div className={styles.supportBadge}>
            <span className={styles.supportLabel}>Exclusive Customer & Chat Support Partner — Algo Allies</span>
            <a href="mailto:algoalliess@gmail.com" className={styles.supportEmail}>
              <span className={styles.gmailIcon}>📧</span> algoalliess@gmail.com
            </a>
          </div>
        </div>
      </div>
      <div className={`container ${styles.bottomBar}`}>
        <p>&copy; {new Date().getFullYear()} Strykr Innovations. All rights reserved.</p>
        <div className={styles.socials}>
          <a href="https://www.linkedin.com/company/stryker-innovations/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">LinkedIn</a>
          <a href="mailto:strykrinnovations@gmail.com" aria-label="Email">Email</a>
          <a href="https://www.instagram.com/strykrinnovations?igsh=OHlwazI3OHBjNW5z" target="_blank" rel="noopener noreferrer" aria-label="Instagram">Instagram</a>
        </div>
      </div>
    </footer>
  );
}
