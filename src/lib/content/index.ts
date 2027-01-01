/**
 * The only module that pages use to read content.
 * To move to the CMS, replace the bodies here and keep the signatures.
 */
import data from "@/generated/content.json";
import { DEFAULT_LOCALE, type Article, type ArticleSummary, type Locale, type Policy, type TopicSlug, type Video } from "./types";

export * from "./types";
export { getTopic, TOPICS } from "./topics";

const articles = data.articles as Article[];
const videos = data.videos as Video[];
const policies = data.policies as Policy[];

const toSummary = ({ html: _html, headings: _headings, ...rest }: Article): ArticleSummary => rest;

interface ArticleQuery {
  locale?: Locale;
  topic?: TopicSlug;
  /** "house" is Ravi and the team, "reader" is the community. */
  from?: "house" | "reader";
  limit?: number;
}

/** Published articles, newest first. */
export async function getArticles({ locale = DEFAULT_LOCALE, topic, from, limit }: ArticleQuery = {}): Promise<ArticleSummary[]> {
  return articles
    .filter((a) => a.locale === locale)
    .filter((a) => !topic || a.topic === topic)
    .filter((a) => !from || (a.author.kind === "reader") === (from === "reader"))
    .slice(0, limit)
    .map(toSummary);
}

export async function getArticle(slug: string, locale: Locale = DEFAULT_LOCALE): Promise<Article | null> {
  return articles.find((a) => a.slug === slug && a.locale === locale) ?? null;
}

/** Same topic first, then the newest of the rest. */
export async function getRelated(article: ArticleSummary, limit = 3): Promise<ArticleSummary[]> {
  const others = (await getArticles({ locale: article.locale })).filter((a) => a.slug !== article.slug);
  return [...others.filter((a) => a.topic === article.topic), ...others.filter((a) => a.topic !== article.topic)].slice(0, limit);
}

export async function getVideos({ featured, topic }: { featured?: boolean; topic?: TopicSlug } = {}): Promise<Video[]> {
  return videos.filter((v) => (featured === undefined || v.featured === featured) && (!topic || v.topic === topic));
}

export async function getPolicies(): Promise<Policy[]> {
  return policies;
}

export async function getPolicy(slug: string): Promise<Policy | null> {
  return policies.find((p) => p.slug === slug) ?? null;
}
