import type { Metadata } from "next";

export const SITE_URL = "https://strykr.dpdns.org";
export const SITE_NAME = "Strykr Innovations";
export const DEFAULT_TITLE = "Strykr Innovations";
export const DEFAULT_DESCRIPTION =
  "Strykr Innovations creates AI-powered software and automation solutions designed to simplify business operations and empower modern digital transformation.";

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
}

/**
 * Build consistent Next.js page metadata with page-specific canonical URLs and Open Graph tags.
 */
export function createPageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
}: PageMetadataOptions): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      url: path,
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
      title: fullTitle,
      description,
      images: ["/og-logo.png"],
    },
  };
}
