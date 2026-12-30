import type { MetadataRoute } from "next";
import { navigation } from "@/config/navigation";
import { siteUrl, basePath } from "@/lib/asset";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteUrl) return [];
  return ["/", "/register", ...navigation.map((n) => n.href)].map((p) => ({
    url: `${siteUrl}${basePath}${p === "/" ? "/" : `${p}/`}`,
  }));
}
