import type { MetadataRoute } from "next";
import { shootCollections } from "./data/site";
import { siteUrl } from "./data/seo";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["", "/about/", "/portfolio/", "/contact/", ...shootCollections.map((collection) => `/portfolio/${collection.slug}/`)];
  return routes.map((path) => ({ url: `${siteUrl}${path}`, lastModified: new Date(), changeFrequency: path === "" ? "monthly" : "yearly", priority: path === "" ? 1 : path.startsWith("/portfolio/") ? 0.9 : 0.8 }));
}
