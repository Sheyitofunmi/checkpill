const fallbackUrl = "http://localhost:3000";

function getSiteUrl(): string {
  const value = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!value) return fallbackUrl;
  try {
    return new URL(value).origin;
  } catch {
    return fallbackUrl;
  }
}

export const siteConfig = {
  name: "CheckPill",
  description:
    "See what is inside a medicine and what official sources say for your stage of pregnancy or breastfeeding.",
  url: getSiteUrl(),
  locale: "en",
  ogLocale: "en_NG",
} as const;

/** Public pages listed in the sitemap. Add a path here when you add a page. */
export const publicRoutes = ["/"] as const;
