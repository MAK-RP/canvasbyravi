"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { SearchEntry } from "@/lib/content/types";
import { getTopic, TOPICS } from "@/lib/content/topics";
import { topicHref } from "@/lib/site";

const KIND = { article: "Article", reader: "Reader article", video: "Video" };

/** The index is only downloaded when someone starts a search. */
const loadIndex = () => import("@/generated/search.json").then((m) => m.default as SearchEntry[]);

function find(index: SearchEntry[], query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return index
    .filter((e) => words.every((w) => e.text.includes(w)))
    .map((e) => ({ e, score: words.filter((w) => e.title.toLowerCase().includes(w)).length }))
    .sort((a, b) => b.score - a.score)
    .map(({ e }) => e);
}

export function SearchBox({ id, autoFocus, onPick }: { id: string; autoFocus?: boolean; onPick?: () => void }) {
  const [index, setIndex] = useState<SearchEntry[] | null>(null);
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let live = true;
    loadIndex().then((data) => live && setIndex(data));
    if (autoFocus) input.current?.focus();
    return () => {
      live = false;
    };
  }, [autoFocus]);

  const hits = index && query.trim() ? find(index, query) : [];
  return (
    <div className="finder" role="search">
      <label htmlFor={id}>Search articles and videos</label>
      <input ref={input} id={id} type="search" autoComplete="off" placeholder="Try “OTP” or “budget”" value={query} onChange={(e) => setQuery(e.target.value)} />
      <p role="status" className="count">
        {!query.trim() ? "" : !index ? "Loading…" : hits.length ? `${hits.length} ${hits.length === 1 ? "result" : "results"}` : `Nothing matches “${query}”. Try a shorter word, or pick a topic.`}
      </p>
      {hits.length > 0 ? (
        <ul className="hits">
          {hits.map((h) => (
            <li key={h.type + h.title}>
              <Link href={h.href} onClick={onPick} data-topic={h.topic}>
                <b>{h.title}</b>
                <span>
                  {KIND[h.type]}, {getTopic(h.topic).name}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="chips">
          {TOPICS.map((t) => (
            <Link key={t.slug} href={topicHref(t.slug)} onClick={onPick} className="chip">
              {t.name}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
