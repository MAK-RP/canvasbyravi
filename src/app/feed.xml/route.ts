import { getArticles } from "@/lib/content";
import { articleHref, SITE, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

const escape = (s: string) => s.replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`);

export async function GET() {
  const items = (await getArticles({ limit: 30 }))
    .map((a) => {
      const link = `${SITE_URL}${articleHref(a)}`;
      return `<item><title>${escape(a.title)}</title><link>${link}</link><guid>${link}</guid><pubDate>${new Date(a.publishedAt).toUTCString()}</pubDate><description>${escape(a.summary)}</description></item>`;
    })
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${escape(SITE.name)}</title><link>${SITE_URL}</link><atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/><description>${escape(SITE.description)}</description><language>en-IN</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { "content-type": "application/rss+xml; charset=utf-8" } });
}
