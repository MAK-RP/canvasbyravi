import type { Metadata } from "next";
import type { Article, Video } from "./content/types";
import { getTopic } from "./content/topics";
import { articleHref, SITE, SITE_URL } from "./site";

/** Title, description, canonical address and share text for one page. */
export function pageMeta(title: string, description: string, path: string, { image = "/og/site", openGraph, ...extra }: Metadata & { image?: string } = {}): Metadata {
  const images = [{ url: image, width: 1200, height: 630, alt: title }];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: SITE.name, locale: "en_IN", type: "website", images, ...openGraph },
    twitter: { card: "summary_large_image", title, description, images },
    ...extra,
  };
}

export const person = {
  "@type": "Person",
  "@id": `${SITE_URL}/about#ravi`,
  name: SITE.author,
  url: `${SITE_URL}/about`,
  jobTitle: "Chartered Accountant",
  sameAs: [SITE.linkedin, SITE.youtube, SITE.youtubeSpiritual, SITE.instagram, SITE.instagramTaste],
};

export const siteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE.name,
  url: SITE_URL,
  description: SITE.description,
  inLanguage: ["en-IN", "hi-IN"],
  publisher: person,
};

export const breadcrumbs = (trail: [name: string, path: string][]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: trail.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE_URL}${path}` })),
});

export const articleLd = (a: Article) => ({
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: a.title,
  description: a.summary,
  datePublished: a.publishedAt,
  dateModified: a.updatedAt ?? a.publishedAt,
  inLanguage: a.locale === "hi" ? "hi-IN" : "en-IN",
  articleSection: getTopic(a.topic).name,
  author: a.author.kind === "ravi" ? person : { "@type": "Person", name: a.author.name, url: a.author.url },
  publisher: person,
  mainEntityOfPage: `${SITE_URL}${articleHref(a)}`,
  image: a.cover ? new URL(a.cover.src, SITE_URL).href : `${SITE_URL}/og/${a.slug}`,
});

/** Only real videos are described to search engines. */
export const videoLd = (videos: Video[]) =>
  videos
    .filter((v) => v.youtubeId && v.publishedAt)
    .map((v) => ({
      "@context": "https://schema.org",
      "@type": "VideoObject",
      name: v.title,
      description: v.description ?? v.title,
      thumbnailUrl: `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`,
      uploadDate: v.publishedAt,
      duration: v.seconds ? `PT${v.seconds}S` : undefined,
      embedUrl: `https://www.youtube-nocookie.com/embed/${v.youtubeId}`,
    }));
