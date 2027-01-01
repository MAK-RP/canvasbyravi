import { ImageResponse } from "next/og";
import type { TopicSlug } from "./content/types";
import { SITE } from "./site";

export const size = { width: 1200, height: 630 };

const GROUND: Record<TopicSlug, [string, string]> = {
  finance: ["#00756f", "#ffffff"],
  markets: ["#2f3fb0", "#ffffff"],
  security: ["#c9157a", "#ffffff"],
  spirituality: ["#ffb000", "#1d1433"],
  life: ["#d7301f", "#ffffff"],
};

/** The picture shown when a page is shared on WhatsApp, LinkedIn or X. */
export function shareImage(title: string, topic?: TopicSlug) {
  const [ground, ink] = topic ? GROUND[topic] : ["#ffffff", "#1d1433"];
  const ring = (r: number, colour: string) => <div key={r} style={{ position: "absolute", width: r * 2, height: r * 2, left: 900 - r, top: 650 - r, borderRadius: r, background: colour }} />;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: ground, color: ink, padding: 72, position: "relative" }}>
        {ring(390, "#ffffff")}
        {ring(360, "#00756f")}
        {ring(280, "#2f3fb0")}
        {ring(200, "#c9157a")}
        {ring(120, "#ffb000")}
        <div style={{ display: "flex", flexDirection: "column", width: 700 }}>
          <div style={{ fontSize: 34 }}>{SITE.name}</div>
          <div style={{ fontSize: title.length > 50 ? 62 : 76, lineHeight: 1.05, marginTop: 28, maxWidth: topic ? 620 : 760 }}>{title}</div>
        </div>
      </div>
    ),
    size,
  );
}
