import type { ObjectSlug } from "@/lib/content/types";
import { asset } from "@/lib/site";

/** Roughly how wide each use is on the page, so that the browser picks a file that is sharp there. */
const WIDTHS = {
  small: "200px",
  card: "(max-width: 720px) 70vw, 400px",
  large: "(max-width: 820px) 84vw, 52vw",
};

/** A still of a topic object, drawn by scripts/render-objects.mjs. It is decoration, so it has no description. */
export function ObjectPicture({ topic, angle = 0, eager, size = "small" }: { topic: ObjectSlug; angle?: number; eager?: boolean; size?: keyof typeof WIDTHS }) {
  const file = (width: number) => asset(`/objects/${topic}-${angle % 3}-${width}.webp`);
  // Only the front view comes in the largest size.
  const widths = angle % 3 === 0 ? [360, 720, 1440] : [360, 720];
  return (
    // eslint-disable-next-line @next/next/no-img-element -- already the right sizes and format
    <img className="object" sizes={WIDTHS[size]} srcSet={widths.map((w) => `${file(w)} ${w}w`).join(", ")} src={file(720)} alt="" width={720} height={720} loading={eager ? "eager" : "lazy"} decoding="async" />
  );
}

/** The same article always shows its object from the same side. */
export const angleFor = (slug: string) => [...slug].reduce((sum, c) => sum + c.charCodeAt(0), 0) % 3;
