import type { Medium, PieceFormat, PieceType } from "./kinds";

/**
 * The contract between the pages and whatever stores the content.
 * Today it is Markdown in /content. Later it is the CMS. Pages only know these types.
 */
export const LOCALES = ["en", "hi"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export const TOPIC_SLUGS = [
  "finance-investing",
  "governance-risk",
  "fraud-information-security",
  "mind-life-spirituality",
  "yoga-fitness",
  "learning-personal-growth",
] as const;
export type TopicSlug = (typeof TOPIC_SLUGS)[number];
/** What has a 3D object: every topic, and Friend Circle. */
export type ObjectSlug = TopicSlug | "friend-circle";

export interface Topic {
  slug: TopicSlug;
  name: string;
  /** One sentence shown on the home page and the topic page. */
  line: string;
  /** Plain description used for search engines. */
  description: string;
}

export interface Author {
  name: string;
  /** "ravi" and "team" articles live at /articles, "reader" articles at /community. */
  kind: "ravi" | "team" | "reader";
  bio?: string;
  url?: string;
  /** Root-relative or absolute URL. */
  photo?: string;
}

export interface Heading {
  id: string;
  text: string;
}

export interface ArticleSummary {
  slug: string;
  locale: Locale;
  title: string;
  /** Up to 160 characters. Doubles as the meta description. */
  summary: string;
  topic: TopicSlug;
  /** What kind of writing or contribution it is. See kinds.ts. */
  type: PieceType;
  /** "text" when left out. */
  format?: PieceFormat;
  author: Author;
  /** ISO date, YYYY-MM-DD. */
  publishedAt: string;
  updatedAt?: string;
  readingMinutes: number;
  featured: boolean;
  /** Placeholder writing. Shows a visible "sample" label. */
  sample: boolean;
  /** Optional photo. With none, the topic illustration is drawn. */
  cover?: { src: string; alt: string; width: number; height: number };
}

export interface Article extends ArticleSummary {
  /** HTML that has ALREADY been sanitised. Pages insert it as is. Every h2 has an id. */
  html: string;
  /** The h2 headings, in order, for the contents list. */
  headings: Heading[];
}

export interface Video {
  id: string;
  title: string;
  /** The 11-character YouTube id, or null for a placeholder. */
  youtubeId: string | null;
  topic: TopicSlug;
  /** "video" when left out. */
  medium?: Medium;
  format: "short" | "long";
  /** Running time in seconds, if known. */
  seconds?: number;
  featured: boolean;
  sample: boolean;
  /** A picture stored on this site, so that nothing is loaded from YouTube. Without one, the topic object is shown. */
  still?: string;
  /** ISO date. Needed for video structured data. */
  publishedAt?: string;
  description?: string;
}

export interface Policy {
  slug: string;
  title: string;
  updatedAt: string;
  html: string;
  headings: Heading[];
}

export interface SearchEntry {
  href: string;
  title: string;
  summary: string;
  topic: TopicSlug;
  type: "article" | "reader" | "video";
  /** Lower-case text to match against. */
  text: string;
}
