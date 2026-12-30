import type { Metadata } from "next";
import { siteUrl, basePath } from "./asset";

export function pageMeta(path: string, title: string, description: string): Metadata {
  const url = siteUrl ? `${siteUrl}${basePath}${path === "/" ? "/" : `${path}/`}` : undefined;
  const image = siteUrl ? `${siteUrl}${basePath}/og.png` : undefined;
  const full = path === "/" ? title : `${title} | ALGORIX'27`;
  return {
    title: path === "/" ? { absolute: title } : title,
    description,
    alternates: url ? { canonical: url } : undefined,
    openGraph: {
      type: "website", siteName: "ALGORIX'27", title: full, description, url,
      images: image ? [{ url: image, width: 1200, height: 630, alt: "ALGORIX'27 emblem and wordmark" }] : undefined,
    },
    twitter: { card: "summary_large_image", title: full, description, images: image ? [image] : undefined },
  };
}
