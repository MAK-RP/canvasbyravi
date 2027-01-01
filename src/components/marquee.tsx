"use client";

import Link from "next/link";
import { useState } from "react";
import { TOPICS } from "@/lib/content/topics";
import { topicHref } from "@/lib/site";
import { Icon } from "./icons";

export function Marquee() {
  const [paused, setPaused] = useState(false);
  return (
    <nav className="marquee" aria-label="Topics" data-paused={paused}>
      <div className="track">
        {[0, 1, 2, 3].map((copy) => (
          <div key={copy} aria-hidden={copy > 0}>
            {TOPICS.map((t) => (
              <Link key={t.slug} href={topicHref(t.slug)} tabIndex={copy > 0 ? -1 : undefined} prefetch={false} data-topic={t.slug}>
                <i aria-hidden="true" />
                {t.name}
              </Link>
            ))}
          </div>
        ))}
      </div>
      <button type="button" className="icon" onClick={() => setPaused(!paused)} aria-label={paused ? "Play moving text" : "Pause moving text"}>
        <Icon name={paused ? "play" : "pause"} />
      </button>
    </nav>
  );
}
