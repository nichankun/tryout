import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

const publicRoutes = [
  { path: "/", changeFrequency: "weekly" as const, priority: 1.0 },
  { path: "/bantuan", changeFrequency: "monthly" as const, priority: 0.6 },
  { path: "/syarat-ketentuan", changeFrequency: "monthly" as const, priority: 0.4 },
  { path: "/kebijakan-privasi", changeFrequency: "monthly" as const, priority: 0.4 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return publicRoutes.map(({ path, changeFrequency, priority }) => ({
    url: new URL(path, SITE_URL).toString(),
    changeFrequency,
    priority,
  }));
}
