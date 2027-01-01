"use client";

import Link from "next/link";
import { useState } from "react";
import type { ArticleSummary, TopicSlug } from "@/lib/content/types";
import { TOPICS } from "@/lib/content/topics";
import { topicHref } from "@/lib/site";
import { ArticleCard } from "./cards";

/** Topics are real links, so each has its own page for search engines. The box filters what is on screen. */
export function ArticleBrowser({ articles, topic }: { articles: ArticleSummary[]; topic?: TopicSlug }) {
  const [query, setQuery] = useState("");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = articles.filter((a) => words.every((w) => `${a.title} ${a.summary}`.toLowerCase().includes(w)));
  return (
    <>
      <div className="filters">
        <nav className="chips" aria-label="Topics">
          <Link className="chip" href="/articles" aria-current={topic ? undefined : "page"}>
            All
          </Link>
          {TOPICS.map((t) => (
            <Link key={t.slug} className="chip" href={topicHref(t.slug)} aria-current={topic === t.slug ? "page" : undefined}>
              {t.name}
            </Link>
          ))}
        </nav>
        <label className="narrow">
          <span>Filter by title</span>
          <input id="filter" type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>
      <p className="count" role="status">
        {shown.length ? `${shown.length} ${shown.length === 1 ? "article" : "articles"}` : query ? "No titles match. Try a shorter word." : "No articles here yet."}
      </p>
      <div className="grid">
        {shown.map((a) => (
          <ArticleCard key={a.slug} article={a} heading="h2" />
        ))}
      </div>
    </>
  );
}
