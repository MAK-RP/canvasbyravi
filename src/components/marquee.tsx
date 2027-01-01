"use client";

import Link from "next/link";
import { useState } from "react";
import { TOPICS } from "@/lib/content/topics";
import { topicHref } from "@/lib/site";
import { Icon } from "./icons";
import { ObjectPicture } from "./object-picture";

/** Two ribbons of topics that cross in space and run in opposite directions. */
export function Ribbons() {
  const [paused, setPaused] = useState(false);
  const row = (reverse: boolean) => (
    <div className={`ribbon ${reverse ? "back" : "front"}`} aria-hidden={reverse || undefined}>
      <div className="run" data-run>
        {[0, 1, 2, 3].map((copy) => (
          <div key={copy} aria-hidden={copy > 0 || undefined}>
            {TOPICS.map((t) =>
              // The ribbon behind is decoration. Links that lie under other links are easy to hit by mistake.
              reverse ? (
                <span key={t.slug}>
                  {t.name}
                  <ObjectPicture topic={t.slug} />
                </span>
              ) : (
                <Link key={t.slug} href={topicHref(t.slug)} tabIndex={copy > 0 ? -1 : undefined} prefetch={false}>
                  {t.name}
                  <ObjectPicture topic={t.slug} />
                </Link>
              ),
            )}
          </div>
        ))}
      </div>
    </div>
  );
  return (
    <nav className="ribbons" aria-label="Topics" data-paused={paused}>
      {row(true)}
      {row(false)}
      <button type="button" className="icon" onClick={() => setPaused(!paused)} aria-label={paused ? "Play moving text" : "Pause moving text"}>
        <Icon name={paused ? "play" : "pause"} />
      </button>
    </nav>
  );
}
