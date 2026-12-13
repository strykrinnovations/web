import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <section
      style={{
        minHeight: "70vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "8rem 1.25rem 4rem",
        textAlign: "center",
      }}
    >
      <div className="container" style={{ maxWidth: "600px" }}>
        <p
          style={{
            fontSize: "0.875rem",
            fontWeight: 700,
            color: "var(--color-accent-blue)",
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            marginBottom: "0.75rem",
          }}
        >
          404 Error
        </p>
        <h1 style={{ marginBottom: "1rem" }}>Page Not Found</h1>
        <p style={{ marginBottom: "2rem" }}>
          The page you are looking for does not exist or may have been moved.
        </p>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "1rem",
            justifyContent: "center",
          }}
        >
          <Link href="/" className="btn btn-primary">
            Return Home
          </Link>
          <Link href="/contact" className="btn btn-secondary">
            Contact Us
          </Link>
        </div>
      </div>
    </section>
  );
}
