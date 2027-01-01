import { readFile } from "node:fs/promises";
import { ImageResponse } from "next/og";
import type { TopicSlug } from "./content/types";
import { SITE } from "./site";

export const size = { width: 1200, height: 630 };

/** Written out in full so that the build can find and include each file. */
const OBJECTS: Record<TopicSlug, () => Promise<Buffer>> = {
  finance: () => readFile(new URL("./share/finance.png", import.meta.url)),
  markets: () => readFile(new URL("./share/markets.png", import.meta.url)),
  security: () => readFile(new URL("./share/security.png", import.meta.url)),
  spirituality: () => readFile(new URL("./share/spirituality.png", import.meta.url)),
  life: () => readFile(new URL("./share/life.png", import.meta.url)),
};
const GROUND: Record<TopicSlug, string> = { finance: "#0a5a47", markets: "#1c2f94", security: "#6e1340", spirituality: "#4b1b7c", life: "#a83c0c" };

/** The picture shown when a page is shared on WhatsApp, LinkedIn or X. */
export async function shareImage(title: string, topic?: TopicSlug) {
  const object = (await OBJECTS[topic ?? "finance"]()).toString("base64");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", background: topic ? GROUND[topic] : "#06352d", color: "#fff", padding: "0 40px 0 72px" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 590 }}>
          <div style={{ fontSize: 34, color: "#ffc24b" }}>{SITE.name}</div>
          <div style={{ fontSize: title.length > 50 ? 60 : 74, lineHeight: 1.08, marginTop: 24 }}>{title}</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- drawn into a picture, not a page */}
        <img src={`data:image/png;base64,${object}`} width={500} height={500} />
      </div>
    ),
    size,
  );
}
