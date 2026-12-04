import { siteMetadata } from "@/data/siteMetaData";
import { getAllPosts } from "@/lib/blog";

export const dynamic = "force-static";

function xml(value: string): string {
  return value.replace(/[<>&"']/g, (char) => ({
    "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;",
  })[char]!);
}

export function GET() {
  const base = siteMetadata.siteUrl;
  const items = getAllPosts().map((post) => {
    const link = `${base}/blog/${encodeURIComponent(post.slug)}`;
    const date = new Date(post.date);
    return `<item><title>${xml(post.title)}</title><link>${xml(link)}</link><guid>${xml(link)}</guid>`
      + (Number.isFinite(date.getTime()) ? `<pubDate>${date.toUTCString()}</pubDate>` : "")
      + (post.summary ? `<description>${xml(post.summary)}</description>` : "") + "</item>";
  }).join("\n");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${xml(siteMetadata.title)}</title>
<link>${xml(base)}</link><description>${xml(siteMetadata.description)}</description>
${items}
</channel></rss>`, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
