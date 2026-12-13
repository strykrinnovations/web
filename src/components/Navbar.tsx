"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import styles from "./Navbar.module.css";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/products", label: "Products" },
  { href: "/technology", label: "Technology" },
  { href: "/join-us", label: "Join Us" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [openPathname, setOpenPathname] = useState<string | null>(null);
  const mobileMenuOpen = openPathname === pathname;
  const popoverRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (!mobileMenuOpen) {
      root.style.overflow = "";
      root.style.touchAction = "";
      document.body.style.overflow = "";
      document.body.style.touchAction = "";
      return;
    }

    root.style.overflow = "hidden";
    root.style.touchAction = "none";
    document.body.style.overflow = "hidden";
    document.body.style.touchAction = "none";

    const closeMenu = () => setOpenPathname(null);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    };

    const handleScrollAttempt = (event: Event) => {
      const target = event.target as Node | null;
      const popover = popoverRef.current;
      if (
        popover &&
        target &&
        popover.contains(target) &&
        popover.scrollHeight > popover.clientHeight
      ) {
        return;
      }
      closeMenu();
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("wheel", handleScrollAttempt, { passive: true });
    window.addEventListener("touchmove", handleScrollAttempt, { passive: true });
    window.addEventListener("scroll", handleScrollAttempt, { passive: true });

    return () => {
      root.style.overflow = "";
      root.style.touchAction = "";
      document.body.style.overflow = "";
      document.body.style.touchAction = "";
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("wheel", handleScrollAttempt);
      window.removeEventListener("touchmove", handleScrollAttempt);
      window.removeEventListener("scroll", handleScrollAttempt);
    };
  }, [mobileMenuOpen]);

  return (
    <header className={`${styles.header} ${isScrolled ? styles.scrolled : ""}`}>
      <div className={`container ${styles.navContainer}`}>
        <Link href="/" className={styles.logo}>
          <Image
            src="/logo.png"
            alt="Strykr Innovations Logo"
            width={40}
            height={40}
            priority
            className={styles.logoImage}
          />
          <span className={styles.logoText}>Strykr Innovations</span>
        </Link>

        {mobileMenuOpen && (
          <div
            className={styles.backdrop}
            onClick={() => setOpenPathname(null)}
            aria-hidden="true"
          />
        )}

        <nav
          ref={popoverRef}
          id="primary-navigation"
          aria-label="Primary Navigation"
          className={`${styles.navLinks} ${mobileMenuOpen ? styles.mobileOpen : ""}`}
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.link} ${isActive ? styles.activeLink : ""}`}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setOpenPathname(null)}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/login"
            className={`btn btn-primary ${styles.loginBtn}`}
            aria-current={pathname === "/login" ? "page" : undefined}
            onClick={() => setOpenPathname(null)}
          >
            Login
          </Link>
        </nav>

        <button
          type="button"
          className={styles.mobileToggle}
          onClick={() => setOpenPathname(mobileMenuOpen ? null : pathname)}
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileMenuOpen}
          aria-controls="primary-navigation"
        >
          <span className={`${styles.menuLine} ${mobileMenuOpen ? styles.line1 : ""}`} aria-hidden="true" />
          <span className={`${styles.menuLine} ${mobileMenuOpen ? styles.line2 : ""}`} aria-hidden="true" />
          <span className={`${styles.menuLine} ${mobileMenuOpen ? styles.line3 : ""}`} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
