import type { TopicSlug } from "@/lib/content/types";
import { asset } from "@/lib/site";

/** A still of a topic object, drawn by scripts/render-objects.mjs. It is decoration, so it has no description. */
export function ObjectPicture({ topic, angle = 0, eager }: { topic: TopicSlug; angle?: number; eager?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- already the right size and format
    <img className="object" src={asset(`/objects/${topic}-${angle % 3}.webp`)} alt="" width={720} height={720} loading={eager ? "eager" : "lazy"} decoding="async" />
  );
}

/** The same article always shows its object from the same side. */
export const angleFor = (slug: string) => [...slug].reduce((sum, c) => sum + c.charCodeAt(0), 0) % 3;
