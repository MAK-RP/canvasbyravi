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
/** Ground and text colours, as in site.css. */
const COLOURS: Record<TopicSlug, [string, string]> = {
  finance: ["#c3ecd5", "#0a5a47"],
  markets: ["#cadfff", "#1f3699"],
  security: ["#ffd3dc", "#82164a"],
  spirituality: ["#e4d6ff", "#512089"],
  life: ["#ffdcc0", "#8e3409"],
};

/** The picture shown when a page is shared on WhatsApp, LinkedIn or X. */
export async function shareImage(title: string, topic?: TopicSlug) {
  const object = (await OBJECTS[topic ?? "finance"]()).toString("base64");
  const [ground, deep] = topic ? COLOURS[topic] : ["#d8f0f5", "#0b4a5a"];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", background: ground, color: deep, padding: "0 40px 0 72px" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 590 }}>
          <div style={{ fontSize: 34, color: "#0e2420" }}>{SITE.name}</div>
          <div style={{ fontSize: title.length > 50 ? 60 : 74, lineHeight: 1.08, marginTop: 24 }}>{title}</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- drawn into a picture, not a page */}
        <img src={`data:image/png;base64,${object}`} width={500} height={500} />
      </div>
    ),
    size,
  );
}
