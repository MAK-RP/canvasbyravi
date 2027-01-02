/**
 * The only module that pages use to read content.
 *
 * Content comes from the CMS. The files in /content fill the gaps: sample articles and videos show until
 * the CMS has its first published one, and a policy shows from its file until the CMS has one with the
 * same address. Without a database, everything comes from the files.
 */
import data from "@/generated/content.json";
import { loadArticles, loadPolicies, loadVideos } from "@/lib/server/content";
import { DEFAULT_LOCALE, type Article, type ArticleSummary, type Locale, type Policy, type SearchEntry, type TopicSlug, type Video } from "./types";

export * from "./types";
export { getTopic, TOPICS } from "./topics";

const hasCms = Boolean(process.env.DATABASE_URL);

// If the database cannot be reached these fail on purpose. The last good page stays up, instead of samples.
async function allArticles(): Promise<Article[]> {
  const published = hasCms ? await loadArticles() : [];
  return published.length ? published : (data.articles as Article[]);
}

async function allVideos(): Promise<Video[]> {
  const published = hasCms ? await loadVideos() : [];
  return published.length ? published : (data.videos as Video[]);
}

const toSummary = ({ html: _html, headings: _headings, ...rest }: Article): ArticleSummary => rest;

interface ArticleQuery {
  locale?: Locale | "all";
  topic?: TopicSlug;
  /** "house" is Ravi and the team, "reader" is Friend Circle. */
  from?: "house" | "reader";
  limit?: number;
}

/** Published articles, newest first. */
export async function getArticles({ locale = DEFAULT_LOCALE, topic, from, limit }: ArticleQuery = {}): Promise<ArticleSummary[]> {
  return (await allArticles())
    .filter((a) => locale === "all" || a.locale === locale)
    .filter((a) => !topic || a.topic === topic)
    .filter((a) => !from || (a.author.kind === "reader") === (from === "reader"))
    .slice(0, limit)
    .map(toSummary);
}

export async function getArticle(slug: string, locale: Locale = DEFAULT_LOCALE): Promise<Article | null> {
  const found = (await allArticles()).filter((a) => a.slug === slug);
  return found.find((a) => a.locale === locale) ?? found[0] ?? null;
}

/** Same topic first, then the newest of the rest. */
export async function getRelated(article: ArticleSummary, limit = 3): Promise<ArticleSummary[]> {
  const others = (await getArticles({ locale: article.locale })).filter((a) => a.slug !== article.slug);
  return [...others.filter((a) => a.topic === article.topic), ...others.filter((a) => a.topic !== article.topic)].slice(0, limit);
}

export async function getVideos({ featured, topic }: { featured?: boolean; topic?: TopicSlug } = {}): Promise<Video[]> {
  return (await allVideos()).filter((v) => (featured === undefined || v.featured === featured) && (!topic || v.topic === topic));
}

export async function getPolicies(): Promise<Policy[]> {
  const files = data.policies as Policy[];
  const published = hasCms ? await loadPolicies() : [];
  const bySlug = new Map(published.map((p) => [p.slug, p]));
  return [...files.map((p) => bySlug.get(p.slug) ?? p), ...published.filter((p) => !files.some((f) => f.slug === p.slug))];
}

export async function getPolicy(slug: string): Promise<Policy | null> {
  return (await getPolicies()).find((p) => p.slug === slug) ?? null;
}

const plain = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

/** Everything the search box looks through. */
export async function getSearchEntries(): Promise<SearchEntry[]> {
  const [articles, videos] = await Promise.all([allArticles(), allVideos()]);
  return [
    ...articles.map((a): SearchEntry => {
      const type = a.author.kind === "reader" ? "reader" : "article";
      return {
        href: `/${type === "reader" ? "friend-circle" : "blogs"}/${a.slug}`,
        title: a.title,
        summary: a.summary,
        topic: a.topic,
        type,
        text: `${a.title} ${a.summary} ${plain(a.html)}`.toLowerCase(),
      };
    }),
    ...videos.map((v): SearchEntry => ({
      href: "/audios-videos", title: v.title, summary: v.description ?? "", topic: v.topic, type: "video", text: `${v.title} ${v.description ?? ""}`.toLowerCase(),
    })),
  ];
}
