"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Non-blocking scroll-reveal observer for `[data-reveal="true"]` elements.
 * - Immediately reveals any elements already in or above the viewport on mount/route change.
 * - Watches DOM additions (e.g. client filter switches) so dynamically inserted elements reveal cleanly.
 * - Respects prefers-reduced-motion: reduce.
 */
export default function ScrollRevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;

    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const allTargets = () =>
      Array.from(document.querySelectorAll<HTMLElement>('[data-reveal="true"]'));

    if (reduced || typeof IntersectionObserver === "undefined") {
      allTargets().forEach((el) => el.setAttribute("data-visible", "true"));
      root.classList.remove("reveal-ready");
      return;
    }

    root.classList.add("reveal-ready");

    const observed = new WeakSet<HTMLElement>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-visible", "true");
            observer.unobserve(entry.target);
          }
        }
      },
      {
        threshold: 0.04,
        rootMargin: "0px 0px -24px 0px",
      }
    );

    const scanTargets = () => {
      const limit = window.innerHeight * 0.98;
      for (const el of allTargets()) {
        if (el.getAttribute("data-visible") === "true") continue;
        if (el.getBoundingClientRect().top <= limit) {
          el.setAttribute("data-visible", "true");
          observer.unobserve(el);
        } else if (!observed.has(el)) {
          observed.add(el);
          observer.observe(el);
        }
      }
    };

    scanTargets();

    const mutationObserver = new MutationObserver(() => {
      scanTargets();
    });
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    window.addEventListener("scroll", scanTargets, { passive: true });

    // Safety sweep: ensure all content near or above the viewport is visible
    const fallbackTimer = window.setTimeout(() => {
      for (const el of allTargets()) {
        if (el.getAttribute("data-visible") !== "true") {
          if (el.getBoundingClientRect().top <= window.innerHeight * 1.35) {
            el.setAttribute("data-visible", "true");
          }
        }
      }
    }, 900);

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
      window.removeEventListener("scroll", scanTargets);
      window.clearTimeout(fallbackTimer);
    };
  }, [pathname]);

  return null;
}
