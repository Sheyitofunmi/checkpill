import type { Metadata } from "next";

import { siteConfig } from "@/lib/site";

type PageMetadata = {
  /** Page title without the site name. Leave out on the home page. */
  title?: string;
  description?: string;
  /** Path of the page, such as "/about". Used for the canonical URL. */
  path?: string;
  /** Share image, as a path in /public or a full URL. Best at 1200x630. */
  image?: string;
  /** Hide the page from search engines. */
  noIndex?: boolean;
};

export function absoluteUrl(path = "/"): string {
  return new URL(path, siteConfig.url).toString();
}

export function createMetadata({
  title,
  description = siteConfig.description,
  path = "/",
  image,
  noIndex = false,
}: PageMetadata = {}): Metadata {
  const url = absoluteUrl(path);
  const shareTitle = title ? `${title} | ${siteConfig.name}` : siteConfig.name;
  const images = image ? [absoluteUrl(image)] : undefined;

  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      locale: siteConfig.ogLocale,
      url,
      title: shareTitle,
      description,
      images,
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title: shareTitle,
      description,
      images,
    },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}
