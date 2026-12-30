import type { NextConfig } from "next";

const resolvedSiteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.CF_PAGES_URL ||
  ""
).replace(/\/$/, "");

const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  images: { unoptimized: true },
  reactStrictMode: true,
  devIndicators: false,
  env: {
    ...(resolvedSiteUrl ? { NEXT_PUBLIC_SITE_URL: resolvedSiteUrl } : {}),
  },
};

export default config;
