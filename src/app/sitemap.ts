import type { MetadataRoute } from "next";
import { getArticles, getPolicies, TOPICS } from "@/lib/content";
import { articleHref, SITE_URL, topicHref } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = (await getArticles()).filter((a) => !a.sample);
  const url = (path: string) => `${SITE_URL}${path}`;
  return [
    ...["/", "/articles", "/watch", "/community", "/submit", "/about", ...TOPICS.map((t) => topicHref(t.slug))].map((p) => ({ url: url(p) })),
    ...articles.map((a) => ({ url: url(articleHref(a)), lastModified: a.updatedAt ?? a.publishedAt })),
    ...(await getPolicies()).map((p) => ({ url: url(`/${p.slug}`), lastModified: p.updatedAt })),
  ];
}
