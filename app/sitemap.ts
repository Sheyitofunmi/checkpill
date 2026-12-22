import type { MetadataRoute } from "next";

import { reviewedEntryIds } from "@/lib/checkpill/data";
import { absoluteUrl } from "@/lib/metadata";
import { publicRoutes } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  // Result pages join the sitemap one by one, as the clinical advisor signs each entry off.
  const routes = [...publicRoutes, ...reviewedEntryIds().map((id) => `/check/${id}`)];
  return routes.map((route) => ({
    url: absoluteUrl(route),
    changeFrequency: "monthly",
    priority: route === "/" ? 1 : 0.7,
  }));
}
