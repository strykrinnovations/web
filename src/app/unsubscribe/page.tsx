import { Suspense } from "react";
import type { Metadata } from "next";
import UnsubscribeForm from "@/components/UnsubscribeForm";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...createPageMetadata({
    title: "Unsubscribe",
    description: "Manage or unsubscribe your email from Strykr Innovations newsletter updates.",
    path: "/unsubscribe",
  }),
  robots: {
    index: false,
    follow: false,
  },
};

export default function UnsubscribePage() {
  return (
    <section style={{ padding: "8rem 0 5rem", minHeight: "75vh" }}>
      <div className="container" style={{ maxWidth: "600px" }}>
        <div className="text-center" style={{ marginBottom: "2rem" }}>
          <h1 style={{ fontSize: "clamp(1.75rem, 4vw, 2.5rem)", marginBottom: "0.75rem" }}>
            Newsletter Preferences
          </h1>
          <p>
            Enter your email address below to unsubscribe from Strykr Innovations updates.
          </p>
        </div>
        <Suspense fallback={<div className="card">Loading preferences...</div>}>
          <UnsubscribeForm />
        </Suspense>
      </div>
    </section>
  );
}
