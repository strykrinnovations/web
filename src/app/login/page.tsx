import { Suspense } from "react";
import type { Metadata } from "next";
import UnifiedPortal from "@/components/UnifiedPortal";

export const metadata: Metadata = {
  title: "Portal Login",
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div style={{ padding: "8rem 1rem", textAlign: "center" }}>Loading portal...</div>}>
      <UnifiedPortal />
    </Suspense>
  );
}
