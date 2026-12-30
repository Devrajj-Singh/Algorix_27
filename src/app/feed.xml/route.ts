import { announcements } from "@/config/announcements";
import { event } from "@/config/event";
import { basePath, siteUrl } from "@/lib/asset";
import { toInstant } from "@/lib/dates";

export const dynamic = "force-static";

const xml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function GET() {
  const origin = siteUrl ? `${siteUrl}${basePath}` : "https://algorix27.local";
  const items = [...announcements]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((a) => {
      const link = `${origin}/announcements/#${encodeURIComponent(a.id)}`;
      return [
        "<item>",
        `<title>${xml(a.title)}</title>`,
        `<link>${xml(link)}</link>`,
        `<guid isPermaLink="true">${xml(link)}</guid>`,
        `<pubDate>${new Date(toInstant(a.date, "09:00")).toUTCString()}</pubDate>`,
        `<description>${xml(a.body.join(" "))}</description>`,
        "</item>",
      ].join("");
    })
    .join("");

  const body = `<?xml version="1.0" encoding="UTF-8"?>` +
    `<rss version="2.0"><channel>` +
    `<title>${xml(event.name)} — Announcements</title>` +
    `<link>${xml(origin)}/announcements/</link>` +
    `<description>${xml(event.summary)}</description>` +
    `<language>en-IN</language>` +
    items +
    `</channel></rss>`;

  return new Response(body, {
    headers: { "content-type": "application/rss+xml; charset=utf-8" },
  });
}
