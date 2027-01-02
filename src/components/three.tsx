"use client";

/** Connects the 3D scenes to the page. The 3D code is downloaded only after the page is readable. */
import { useEffect, useRef, type ReactNode } from "react";
import type { ObjectSlug } from "@/lib/content/types";
import { ObjectPicture } from "./object-picture";

type Connection = { saveData?: boolean };

/** Visitors who prefer less motion, or are saving data, keep the still pictures. */
function wanted() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  return !(navigator as Navigator & { connection?: Connection }).connection?.saveData;
}

let hardware: boolean | undefined;

/** True if a graphics chip does the drawing. Without one the processor fakes it, far too slowly to be pleasant. */
function hasGraphicsChip() {
  if (hardware !== undefined) return hardware;
  const gl = document.createElement("canvas").getContext("webgl2");
  if (!gl) return (hardware = false);
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return (hardware = !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name));
}

/** Runs `start` when the browser is idle, and cleans up whatever it returned. */
function whenIdle(start: () => Promise<() => void>) {
  let stop: (() => void) | undefined;
  let gone = false;
  const run = () => {
    if (gone || !hasGraphicsChip()) return;
    start()
      .then((s) => (gone ? s() : (stop = s)))
      // No WebGL on this device. The still pictures are already there.
      .catch(() => {});
  };
  const idle = window.requestIdleCallback?.(run, { timeout: 1200 });
  const timer = idle === undefined ? setTimeout(run, 300) : undefined;
  return () => {
    gone = true;
    if (idle !== undefined) cancelIdleCallback(idle);
    clearTimeout(timer);
    stop?.();
  };
}

/** Wraps the sections that share one big 3D picture. They are marked with data-chapter, and the photo with data-orbit. */
export function Stage({ children, className = "" }: { children: ReactNode; className?: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = stage.current!;
    if (!wanted()) return;
    return whenIdle(async () => {
      const { startOrbit } = await import("@/three/orbit");
      const stop = startOrbit({
        stage: el,
        canvas: canvas.current!,
        photo: el.querySelector<HTMLElement>("[data-orbit]")!,
        chapters: [...el.querySelectorAll<HTMLElement>("[data-chapter]")],
        onReady: () => (el.dataset.live = "true"),
        onGiveUp: () => {
          delete el.dataset.live;
          el.style.backgroundColor = "";
        },
      });
      return () => {
        delete el.dataset.live;
        stop();
      };
    });
  }, []);
  return (
    <div className={`stage ${className}`} ref={stage}>
      <div className="sky" aria-hidden="true">
        <canvas ref={canvas} />
      </div>
      {children}
    </div>
  );
}

/** One object that visitors can spin. */
export function Spinner({ topic, priority }: { topic: ObjectSlug; priority?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = box.current!;
    if (!wanted()) return;
    return whenIdle(async () => {
      const { startSingle } = await import("@/three/single");
      const stop = startSingle(canvas.current!, topic, () => (el.dataset.live = "true"), () => delete el.dataset.live);
      return () => {
        delete el.dataset.live;
        stop();
      };
    });
  }, [topic]);
  return (
    <div className="spinner" ref={box} aria-hidden="true">
      <ObjectPicture topic={topic} eager={priority} size="large" />
      <canvas ref={canvas} />
    </div>
  );
}
