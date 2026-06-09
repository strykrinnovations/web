"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className={`${styles.header} ${isScrolled ? styles.scrolled : ""}`}>
      <div className={`container ${styles.navContainer}`}>
        <Link href="/" className={styles.logo}>
          <Image src="/logo.jpeg" alt="Strykr Innovations Logo" width={40} height={40} className={styles.logoImage} />
          <span className={styles.logoText}>Strykr Innovations</span>
        </Link>

        <nav className={`${styles.navLinks} ${mobileMenuOpen ? styles.mobileOpen : ""}`}>
          <Link href="/" className={styles.link} onClick={() => setMobileMenuOpen(false)}>Home</Link>
          <Link href="/about" className={styles.link} onClick={() => setMobileMenuOpen(false)}>About</Link>
          <Link href="/services" className={styles.link} onClick={() => setMobileMenuOpen(false)}>Services</Link>
          <Link href="/products" className={styles.link} onClick={() => setMobileMenuOpen(false)}>Projects</Link>
          <Link href="/contact" className={styles.link} onClick={() => setMobileMenuOpen(false)}>Contact</Link>
          <Link href="/join-us" className="btn btn-primary" onClick={() => setMobileMenuOpen(false)}>Join Us</Link>
        </nav>

        <button 
          className={styles.mobileToggle} 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle Menu"
        >
          <span className={`${styles.bar} ${mobileMenuOpen ? styles.bar1 : ""}`}></span>
          <span className={`${styles.bar} ${mobileMenuOpen ? styles.bar2 : ""}`}></span>
          <span className={`${styles.bar} ${mobileMenuOpen ? styles.bar3 : ""}`}></span>
        </button>
      </div>
    </header>
  );
}
