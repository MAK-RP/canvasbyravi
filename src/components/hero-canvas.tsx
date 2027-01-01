"use client";

/**
 * The opening canvas. A sun rises in brush strokes, then the visitor can paint over it.
 * Plain 2D canvas: no library, nothing to download, and it stops working as soon as the strokes are done.
 */
import { useEffect, useRef, useState } from "react";

const COLOURS = [
  { name: "Teal", value: "#00756f" },
  { name: "Indigo", value: "#2f3fb0" },
  { name: "Pink", value: "#c9157a" },
  { name: "Marigold", value: "#ffb000" },
  { name: "Red", value: "#d7301f" },
];

type Point = { x: number; y: number };
type Stroke = { colour: string; width: number; points: Point[]; seed: number };

function random(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** A brush is a row of bristles. Each keeps its own shade, thickness and dry patches. */
function makeBrush(colour: string, width: number, seed: number) {
  const rnd = random(seed);
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16)) as [number, number, number];
  const count = Math.max(10, Math.round(width / 2.1));
  return Array.from({ length: count }, (_, i) => {
    const across = (i / (count - 1)) * 2 - 1;
    const shade = (rnd() - 0.5) * 34;
    const channel = (v: number) => Math.max(0, Math.min(255, Math.round(v + shade)));
    const edge = Math.abs(across) > 0.86;
    return {
      offset: (across * width) / 2,
      style: `rgba(${channel(r)},${channel(g)},${channel(b)},${edge ? 0.5 : 1})`,
      size: (width / count) * (1.15 + rnd() * 0.9),
      dry: rnd() < (edge ? 0.5 : 0.1) ? 0.3 + rnd() * 0.5 : 1,
    };
  });
}

function paint(ctx: CanvasRenderingContext2D, stroke: Stroke, brush: ReturnType<typeof makeBrush>, from: number, to: number) {
  const { points } = stroke;
  const normal = (i: number): Point => {
    const a = points[Math.max(0, i - 1)]!;
    const b = points[Math.min(points.length - 1, i + 1)]!;
    const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { x: -(b.y - a.y) / length, y: (b.x - a.x) / length };
  };
  ctx.lineCap = "butt";
  ctx.lineJoin = "round";
  for (const bristle of brush) {
    const end = Math.min(to, Math.floor((points.length - 1) * bristle.dry));
    if (end <= from) continue;
    ctx.beginPath();
    for (let i = from; i <= end; i++) {
      const p = points[i]!;
      const n = normal(i);
      ctx.lineTo(p.x + n.x * bristle.offset, p.y + n.y * bristle.offset);
    }
    ctx.strokeStyle = bristle.style;
    ctx.lineWidth = bristle.size;
    ctx.stroke();
  }
}

/** The sun sits low on the right, with three arcs around it. On a phone it rises under the text. */
function sunrise(w: number, h: number): Stroke[] {
  const wide = w > 820;
  const cx = wide ? w * 0.79 : w * 0.5;
  const cy = wide ? h * 1.0 : h * 1.01;
  const unit = wide ? Math.min(w * 0.34, h * 0.86) : Math.min(w * 0.66, h * 0.42);
  const arc = (radius: number, width: number, colour: string, seed: number): Stroke => {
    const steps = 90;
    const points = Array.from({ length: steps + 1 }, (_, i) => {
      const angle = Math.PI * (0.96 + (i / steps) * 1.08);
      const wobble = Math.sin(i / 9 + seed) * radius * 0.006;
      return { x: cx + Math.cos(angle) * (radius + wobble), y: cy + Math.sin(angle) * (radius + wobble) };
    });
    return { colour, width, points, seed };
  };
  return [
    arc(unit * 0.95, unit * 0.15, "#00756f", 11),
    arc(unit * 0.77, unit * 0.15, "#2f3fb0", 23),
    arc(unit * 0.59, unit * 0.15, "#c9157a", 37),
    arc(unit * 0.2, unit * 0.44, "#ffb000", 41),
  ];
}

export function HeroCanvas() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const colour = useRef(COLOURS[2]!.value);
  const restart = useRef<() => void>(() => {});
  const [picked, setPicked] = useState(COLOURS[2]!.value);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let size = { w: 0, h: 0 };
    let own: { stroke: Stroke; brush: ReturnType<typeof makeBrush> }[] = [];
    let active: (typeof own)[number] | null = null;

    const fit = () => {
      const { width, height } = el.getBoundingClientRect();
      const ratio = Math.min(devicePixelRatio, 2);
      size = { w: width, h: height };
      el.width = width * ratio;
      el.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const play = (animate: boolean) => {
      cancelAnimationFrame(frame);
      ctx.clearRect(0, 0, size.w, size.h);
      const strokes = sunrise(size.w, size.h).map((stroke) => ({ stroke, brush: makeBrush(stroke.colour, stroke.width, stroke.seed), done: 0 }));
      const finish = () => own.forEach((o) => paint(ctx, o.stroke, o.brush, 0, o.stroke.points.length - 1));
      if (!animate || still.matches) {
        strokes.forEach((s) => paint(ctx, s.stroke, s.brush, 0, s.stroke.points.length - 1));
        finish();
        return;
      }
      const start = performance.now();
      const tick = (now: number) => {
        let busy = false;
        strokes.forEach((s, i) => {
          const t = Math.max(0, Math.min(1, (now - start - i * 260) / 900));
          const target = Math.round((1 - (1 - t) ** 3) * (s.stroke.points.length - 1));
          if (target > s.done) {
            paint(ctx, s.stroke, s.brush, s.done, target);
            s.done = target;
          }
          if (t < 1) busy = true;
        });
        if (busy) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    const at = (e: PointerEvent): Point => {
      const box = el.getBoundingClientRect();
      return { x: e.clientX - box.left, y: e.clientY - box.top };
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const width = Math.max(26, size.w * 0.035);
      const seed = 1 + Math.floor(Math.random() * 1e6);
      active = { stroke: { colour: colour.current, width, points: [at(e)], seed }, brush: makeBrush(colour.current, width, seed).map((b) => ({ ...b, dry: 1 })) };
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!active) return;
      const { points } = active.stroke;
      const p = at(e);
      const last = points[points.length - 1]!;
      if (Math.hypot(p.x - last.x, p.y - last.y) < 5) return;
      // Ease towards the pointer so quick turns stay round.
      points.push({ x: last.x + (p.x - last.x) * 0.7, y: last.y + (p.y - last.y) * 0.7 });
      paint(ctx, active.stroke, active.brush, Math.max(0, points.length - 3), points.length - 1);
    };
    const up = () => {
      if (active && active.stroke.points.length > 1) own.push(active);
      active = null;
    };

    fit();
    play(true);
    restart.current = () => {
      own = [];
      play(true);
    };
    const observer = new ResizeObserver(() => {
      const { width, height } = el.getBoundingClientRect();
      if (Math.abs(width - size.w) < 1 && Math.abs(height - size.h) < 1) return;
      fit();
      play(false);
    });
    observer.observe(el);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <>
      <canvas ref={canvas} className="paint" aria-hidden="true" />
      <div className="palette" role="group" aria-label="Paint on the canvas">
        <span>Pick a colour and paint</span>
        {COLOURS.map((c) => (
          <button
            key={c.value}
            type="button"
            className="swatch"
            style={{ backgroundColor: c.value }}
            aria-label={c.name}
            aria-pressed={picked === c.value}
            onClick={() => {
              colour.current = c.value;
              setPicked(c.value);
            }}
          />
        ))}
        <button type="button" className="text" onClick={() => restart.current()}>
          Start again
        </button>
      </div>
    </>
  );
}
