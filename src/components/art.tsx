/**
 * The five topic illustrations, drawn in flat SVG.
 * Lines and shapes read the CSS variable --p (0 to 1). On the home page, scrolling drives it.
 * Everywhere else it is 1, so the picture is simply finished.
 */
import type { CSSProperties } from "react";
import type { TopicSlug } from "@/lib/content/types";

const C = { ink: "#1d1433", white: "#ffffff", teal: "#00756f", indigo: "#2f3fb0", pink: "#c9157a", sun: "#ffb000", red: "#d7301f", sky: "#8fd0f0", cream: "#fff0c9" };

/** Maps the part of --p between `from` and `to` onto 0..1. */
const step = (from: number, to: number) => `clamp(0, (var(--p, 1) - ${from}) / ${(to - from).toFixed(3)}, 1)`;
const rise = (from: number, to: number, distance: number): CSSProperties => ({ transform: `translateY(calc((1 - ${step(from, to)}) * ${distance}px))` });
const fade = (from: number, to: number): CSSProperties => ({ opacity: `calc(${step(from, to)})` });
const draw = (from: number, to: number): CSSProperties => ({ strokeDasharray: 1, strokeDashoffset: `calc(1 - ${step(from, to)})` });

function Coin({ x, y, r = 58 }: { x: number; y: number; r?: number }) {
  const e = r * 0.34;
  return (
    <g>
      <path d={`M${x - r} ${y}v17a${r} ${e} 0 0 0 ${2 * r} 0v-17z`} fill="#d98a00" />
      <path d={`M${x + r * 0.35} ${y + 10}v${e + 5}a${r} ${e} 0 0 0 ${r * 0.65} -${e - 2}v-13z`} fill="#b56f00" />
      <ellipse cx={x} cy={y} rx={r} ry={e} fill={C.sun} />
      <ellipse cx={x} cy={y} rx={r * 0.7} ry={e * 0.66} fill="none" stroke="#d98a00" strokeWidth="4" />
    </g>
  );
}

function Finance() {
  const stacks = [
    { x: 96, n: 3 },
    { x: 240, n: 6 },
    { x: 384, n: 10 },
  ];
  return (
    <>
      <circle cx="384" cy="150" r="128" fill={C.pink} />
      <path d="M0 400h480v80H0z" fill={C.ink} />
      <path d="M30 318C120 300 130 240 226 226S340 120 446 58" pathLength="1" fill="none" stroke={C.white} strokeWidth="12" strokeLinecap="round" style={draw(0.35, 0.95)} />
      {stacks.map(({ x, n }, s) =>
        Array.from({ length: n }, (_, i) => (
          <g key={`${x}-${i}`} style={{ ...rise(s * 0.12 + i * 0.05, s * 0.12 + i * 0.05 + 0.2, -420) }}>
            <Coin x={x} y={396 - i * 21} />
          </g>
        )),
      )}
    </>
  );
}

function Markets() {
  const bars = [
    [40, 300, 70, 1], [92, 270, 62, 1], [144, 286, 78, 0], [196, 226, 92, 1], [248, 240, 64, 0], [300, 172, 96, 1], [352, 190, 52, 0], [404, 104, 110, 1],
  ] as const;
  return (
    <>
      <path d="M0 356C70 318 120 372 196 330S330 300 480 196V480H0z" fill={C.sky} />
      <path d="M0 410C90 372 150 424 238 388S380 372 480 300V480H0z" fill={C.ink} />
      {bars.map(([x, y, h, up], i) => (
        <g key={x} style={{ ...rise(i * 0.07, i * 0.07 + 0.3, 420) }}>
          <path d={`M${x + 17} ${y - 26}v${h + 52}`} stroke={C.white} strokeWidth="5" strokeLinecap="round" />
          <rect x={x} y={y} width="34" height={h} rx="3" fill={up ? C.sun : C.red} />
          <rect x={x + 23} y={y} width="11" height={h} rx="3" fill={up ? "#d98a00" : "#a51f12"} />
        </g>
      ))}
      <path d="M-10 250C60 190 120 262 186 190S310 130 352 120S420 50 490 36" pathLength="1" fill="none" stroke={C.white} strokeWidth="10" strokeLinecap="round" style={draw(0.4, 1)} />
    </>
  );
}

function Security() {
  const ridges = [18, 36, 54, 72, 90];
  return (
    <>
      <circle cx="240" cy="270" r="210" fill="#9e0d5e" />
      <g style={{ ...rise(0.1, 0.75, -58) }}>
        <path d="M150 236v-76a90 90 0 0 1 180 0v76" fill="none" stroke={C.ink} strokeWidth="38" />
        <path d="M143 236v-76a97 97 0 0 1 97-97" fill="none" stroke="#5b4a8c" strokeWidth="8" />
      </g>
      <rect x="92" y="212" width="296" height="232" rx="30" fill={C.sun} />
      <path d="M330 212h28a30 30 0 0 1 30 30v172a30 30 0 0 1-30 30H122a30 30 0 0 1-22-10c120 0 230-40 230-222z" fill="#d98a00" />
      <g fill="none" stroke={C.ink} strokeWidth="9" strokeLinecap="round">
        {ridges.map((r, i) => (
          <path key={r} pathLength="1" style={draw(0.3 + i * 0.09, 0.62 + i * 0.09)} d={`M${240 - r} ${346 + 34 - i * 5}v${-34 + i * 2}a${r} ${r} 0 0 1 ${2 * r} 0v${30 - i * 4}`} />
        ))}
        <path pathLength="1" style={draw(0.25, 0.5)} d="M240 350v38" />
      </g>
    </>
  );
}

function Spirituality() {
  return (
    <>
      {[210, 164, 118].map((r, i) => (
        <circle key={r} cx="240" cy="206" r={r} fill={["#ffc53d", "#ffd978", C.cream][i]} style={{ transformOrigin: "240px 206px", transform: `scale(calc(0.25 + 0.75 * ${step(i * 0.08, 0.6 + i * 0.1)}))` }} />
      ))}
      <path d="M0 404h480v76H0z" fill={C.pink} />
      <g className="flame">
        <path d="M240 78c52 66 66 100 66 138a66 66 0 0 1-132 0c0-38 14-72 66-138z" fill={C.red} />
        <path d="M240 142c30 40 38 58 38 82a38 38 0 0 1-76 0c0-24 8-42 38-82z" fill={C.sun} />
        <path d="M240 196c13 17 17 26 17 36a17 17 0 0 1-34 0c0-10 4-19 17-36z" fill={C.white} />
      </g>
      <path d="M62 284c70 22 286 22 356 0c-6 86-80 142-178 142S68 370 62 284z" fill={C.ink} />
      <path d="M418 284c-6 86-80 142-178 142c-16 0-31-1-46-4c96-12 150-62 168-126c24-3 43-7 56-12z" fill="#3b2a63" />
      <path d="M62 284c70-22 286-22 356 0c-70 22-286 22-356 0z" fill="#8a4a12" />
      <g fill={C.sun}>
        {[120, 160, 200, 240, 280, 320, 360].map((x, i) => (
          <circle key={x} cx={x} cy={342 - Math.abs(240 - x) * 0.06 + (i % 2) * 6} r="7" style={fade(0.4 + i * 0.06, 0.55 + i * 0.06)} />
        ))}
      </g>
      <path d="M96 446h120M262 446h150M176 464h130" stroke={C.sun} strokeWidth="6" strokeLinecap="round" pathLength="1" style={draw(0.5, 1)} />
    </>
  );
}

function Life() {
  return (
    <>
      <circle cx="318" cy="168" r="92" fill={C.sun} style={{ ...rise(0, 0.8, 190) }} />
      <path d="M0 262l92-108 74 78 96-128 104 128 52-46 62 70v224H0z" fill={C.pink} />
      <path d="M262 104l104 128 52-46 62 70v60c-90-10-150-70-218-212z" fill="#9e0d5e" />
      <path d="M0 322c90-58 176-52 262-14s150 24 218-16v188H0z" fill={C.teal} />
      <path d="M0 392c120-44 230-28 320 4s120 20 160 8v76H0z" fill={C.ink} />
      <path d="M186 490c-10-44 92-54 96-84s-96-32-88-62s86-26 92-50" pathLength="1" fill="none" stroke={C.cream} strokeWidth="17" strokeLinecap="round" style={draw(0.1, 0.9)} />
      <g style={fade(0.75, 0.95)}>
        <circle cx="288" cy="240" r="11" fill={C.ink} />
        <path d="M277 290l5-34q6-7 13 0l6 34z" fill={C.ink} />
        <path d="M304 262v32" stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
      </g>
    </>
  );
}

const PICTURES = { finance: Finance, markets: Markets, security: Security, spirituality: Spirituality, life: Life };
/** Different crops of the same picture, so two articles on one topic don't look identical. */
const CROPS = ["0 0 480 480", "150 20 320 320", "10 150 320 320", "90 70 300 300"];

export function Art({ topic, crop = 0, className }: { topic: TopicSlug; crop?: number; className?: string }) {
  const Picture = PICTURES[topic];
  return (
    <svg className={className} viewBox={CROPS[crop % CROPS.length]} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <Picture />
    </svg>
  );
}

/** A stable crop for a slug. */
export const cropFor = (slug: string) => [...slug].reduce((sum, c) => sum + c.charCodeAt(0), 0) % CROPS.length;

export function Mark() {
  return (
    <svg viewBox="0 0 48 28" aria-hidden="true" focusable="false">
      <g fill="none" strokeWidth="4">
        <path d="M2 27a22 22 0 0 1 44 0" stroke={C.teal} />
        <path d="M7.500 27a16.500 16.500 0 0 1 33 0" stroke={C.indigo} />
        <path d="M13 27a11 11 0 0 1 22 0" stroke={C.pink} />
      </g>
      <path d="M17 27a7 7 0 0 1 14 0z" fill={C.sun} />
    </svg>
  );
}
