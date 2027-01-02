import type { ArticleSummary, TopicSlug } from "./content/types";

/** Set NEXT_PUBLIC_SITE_URL to the real domain. Nothing else needs to change. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
/** Search engines are kept out until this is "true", so placeholder articles are never indexed. */
export const INDEXABLE = process.env.NEXT_PUBLIC_SITE_INDEXABLE === "true";

export const SITE = {
  name: "Canvas by Ravi",
  author: "Ravi Pant",
  description: "Articles and videos by CA Ravi Pant and his readers on money, markets, information security, spirituality and everyday life.",
  linkedin: "https://www.linkedin.com/in/ca-ravi-pant/",
  youtube: "https://www.youtube.com/@caRaviPant",
  youtubeSpiritual: "https://www.youtube.com/@growwithTASTE",
  instagram: "https://www.instagram.com/caravipant/",
};

/** A file from /public. The one-file preview keeps its files beside the page instead of at the top of a domain. */
export const asset = (path: string) => (process.env.NEXT_PUBLIC_DESIGN_PREVIEW === "true" && path.startsWith("/") ? path.slice(1) : path);

export const NAV = [
  { href: "/articles", label: "Articles" },
  { href: "/watch", label: "Watch" },
  { href: "/community", label: "Community" },
  { href: "/about", label: "About" },
];

export const articleHref = (a: Pick<ArticleSummary, "slug" | "author">) =>
  `/${a.author.kind === "reader" ? "community" : "articles"}/${a.slug}`;
export const topicHref = (slug: TopicSlug) => `/topics/${slug}`;

const dateFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const formatDate = (iso: string) => dateFormat.format(new Date(iso));

export const formatLength = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
