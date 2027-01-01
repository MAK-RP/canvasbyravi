import Link from "next/link";
import { TOPICS } from "@/lib/content/topics";
import type { TopicSlug } from "@/lib/content/types";
import { topicHref } from "@/lib/site";
import { ObjectPicture } from "./object-picture";

/** All five topics, one tap away, at the end of a page. */
export function TopicDock({ current, title = "Or pick a topic" }: { current?: TopicSlug; title?: string }) {
  return (
    <nav className="band dock" aria-label="Topics">
      <h2>{title}</h2>
      <ul>
        {TOPICS.map((t) => (
          <li key={t.slug} data-topic={t.slug} data-reveal>
            <Link href={topicHref(t.slug)} data-tilt aria-current={t.slug === current ? "true" : undefined}>
              <ObjectPicture topic={t.slug} />
              <span>{t.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
