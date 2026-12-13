import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollRevealObserver from "@/components/ScrollRevealObserver";
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_TITLE,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0ea5e9",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  keywords: [
    "Strykr Innovations",
    "Strykr",
    "AI Automation",
    "SaaS Development",
    "AI Chatbots",
    "Web Development",
    "Software Solutions",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    url: SITE_URL,
    images: [
      {
        url: "/og-logo.png",
        width: 1024,
        height: 1024,
        alt: "Strykr Innovations Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: ["/og-logo.png"],
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      alternateName: "Strykr",
      url: `${SITE_URL}/`,
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      alternateName: "Strykr",
      url: `${SITE_URL}/`,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/og-logo.png`,
        width: 1024,
        height: 1024,
      },
      email: "contact@strykr.dpdns.org",
      contactPoint: [
        {
          "@type": "ContactPoint",
          email: "contact@strykr.dpdns.org",
          contactType: "customer support",
        },
        {
          "@type": "ContactPoint",
          email: "info@strykr.dpdns.org",
          contactType: "general information",
        },
        {
          "@type": "ContactPoint",
          email: "hr@strykr.dpdns.org",
          contactType: "recruitment",
        },
      ],
      sameAs: ["https://www.linkedin.com/company/stryker-innovations/"],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />
        <Navbar />
        <ScrollRevealObserver />
        <main id="main-content">{children}</main>
        <Footer />
        <div className="floating-widgets">
          <Link
            href="/contact"
            className="floating-btn contact-btn"
            aria-label="Contact Us"
            title="Contact Us"
          >
            <span aria-hidden="true">📧</span>
          </Link>
        </div>
      </body>
    </html>
  );
}
