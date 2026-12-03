import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/lib/monetization";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: `${SITE_CONFIG.siteUrl}/`, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_CONFIG.siteUrl}/privacy`, lastModified, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_CONFIG.siteUrl}/terms`, lastModified, changeFrequency: "yearly", priority: 0.3 },
  ];
}
