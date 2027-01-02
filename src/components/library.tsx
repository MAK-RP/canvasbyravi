"use client";

import { useId, useState, type ReactNode } from "react";
import { CONTRIBUTION_TYPES, LANGUAGES, MEDIA, PIECE_FORMATS, typeName, WRITING_TYPES } from "@/lib/content/kinds";
import { getTopic, TOPICS } from "@/lib/content/topics";
import type { ArticleSummary, Video } from "@/lib/content/types";
import { ArticleCard, ReaderCard } from "./cards";
import { VideoWall } from "./videos";

interface Option {
  slug: string;
  name: string;
}
interface Filter<T> {
  label: string;
  options: readonly Option[];
  of: (item: T) => string;
}
interface Props<T> {
  items: T[];
  /** The words that the search box looks through. */
  text: (item: T) => string;
  /** Shown as a row of buttons, because it is the choice people make first. */
  main?: Filter<T>;
  /** Shown as menus. */
  more?: Filter<T>[];
  noun: [one: string, many: string];
  children: (shown: T[]) => ReactNode;
}

/** Search and filters for a list. Each choice shows how many items it has. */
function Library<T>({ items, text, main, more = [], noun, children }: Props<T>) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<Record<string, string>>({});
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const filters = main ? [main, ...more] : more;
  const shown = items.filter((item) => filters.every((f) => !picked[f.label] || f.of(item) === picked[f.label]) && words.every((w) => text(item).toLowerCase().includes(w)));
  const pick = (label: string, value: string) => setPicked((old) => ({ ...old, [label]: value }));
  const active = words.length > 0 || Object.values(picked).some(Boolean);
  const count = (f: Filter<T>, slug: string) => items.filter((item) => f.of(item) === slug).length;
  return (
    <>
      <div className="library" role="search" aria-label={`Filter ${noun[1]}`}>
        {main && (
          <div className="chips" role="group" aria-label={main.label}>
            {[{ slug: "", name: "All" }, ...main.options].map((o) => (
              <button key={o.slug} type="button" className="chip" aria-pressed={(picked[main.label] ?? "") === o.slug} onClick={() => pick(main.label, o.slug)}>
                {o.name}
              </button>
            ))}
          </div>
        )}
        <div className="menus">
          <label htmlFor={`${id}-q`}>
            <span>Search</span>
            <input id={`${id}-q`} type="search" placeholder="Any word" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          {more.map((f) => (
            <label key={f.label}>
              <span>{f.label}</span>
              <select value={picked[f.label] ?? ""} onChange={(e) => pick(f.label, e.target.value)}>
                <option value="">All</option>
                {f.options.map((o) => (
                  <option key={o.slug} value={o.slug}>
                    {o.name} ({count(f, o.slug)})
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </div>
      <p className="count">
        <span role="status">{shown.length ? `${shown.length} ${noun[shown.length === 1 ? 0 : 1]}` : active ? "Nothing here yet for that choice." : "Nothing here yet."}</span>
        {active && (
          <button
            type="button"
            className="text"
            onClick={() => {
              setQuery("");
              setPicked({});
            }}
          >
            Clear filters
          </button>
        )}
      </p>
      {shown.length > 0 && children(shown)}
    </>
  );
}

const words = (a: ArticleSummary) => `${a.title} ${a.summary} ${a.author.name} ${typeName(a.type)} ${getTopic(a.topic).name}`;
const domain = { label: "Domain", options: TOPICS, of: (x: { topic: string }) => x.topic };
const language: Filter<ArticleSummary> = { label: "Language", options: LANGUAGES, of: (a) => a.locale };
const grid = (list: ArticleSummary[]) => (
  <div className="grid">
    {list.map((a) => (
      <ArticleCard key={a.slug} article={a} heading="h2" />
    ))}
  </div>
);

export function BlogLibrary({ articles }: { articles: ArticleSummary[] }) {
  return (
    <Library items={articles} text={words} noun={["blog", "blogs"]} main={{ label: "Type of writing", options: WRITING_TYPES, of: (a) => a.type }} more={[domain, language]}>
      {grid}
    </Library>
  );
}

/** Everything written on one topic, by Ravi, the team and friends. */
export function TopicLibrary({ articles }: { articles: ArticleSummary[] }) {
  return (
    <Library items={articles} text={words} noun={["piece", "pieces"]} more={[language]}>
      {grid}
    </Library>
  );
}

export function FriendLibrary({ articles }: { articles: ArticleSummary[] }) {
  const people = [...new Set(articles.map((a) => a.author.name))].sort().map((name) => ({ slug: name, name }));
  return (
    <Library
      items={articles}
      text={words}
      noun={["contribution", "contributions"]}
      main={{ label: "Type of contribution", options: CONTRIBUTION_TYPES, of: (a) => a.type }}
      more={[domain, { label: "Format", options: PIECE_FORMATS, of: (a) => a.format ?? "text" }, { label: "Contributor", options: people, of: (a) => a.author.name }, language]}
    >
      {(list) => (
        <div className="letters">
          {list.map((a) => (
            <ReaderCard key={a.slug} article={a} heading="h2" />
          ))}
        </div>
      )}
    </Library>
  );
}

export function MediaLibrary({ videos }: { videos: Video[] }) {
  return (
    <Library
      items={videos}
      text={(v) => `${v.title} ${v.description ?? ""} ${getTopic(v.topic).name}`}
      noun={["recording", "recordings"]}
      main={{ label: "Content format", options: MEDIA, of: (v) => v.medium ?? "video" }}
      more={[domain]}
    >
      {(list) => <VideoWall videos={list} />}
    </Library>
  );
}
