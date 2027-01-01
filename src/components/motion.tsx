"use client";

/**
 * Motion for ordinary page elements. The 3D scenes are in components/three.tsx.
 *   data-reveal   swings up into place once, the first time it is seen
 *   data-scene    gets --p, from 0 to 1, as it travels up the screen
 *   data-tilt     leans towards the pointer, with its layers at different depths
 *   data-run      a moving row that speeds up while the page scrolls
 * Without JavaScript, or with reduced motion, everything is simply visible and still.
 */
import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Only hide what is still below the screen, so nothing that was already visible flickers.
    const waiting = [...document.querySelectorAll<HTMLElement>("[data-reveal]")].filter((el) => el.getBoundingClientRect().top > innerHeight * 0.95);
    waiting.forEach((el) => el.classList.add("waiting"));
    const reveal = new IntersectionObserver(
      (entries) => {
        let turn = 0;
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          (target as HTMLElement).style.animationDelay = `${turn++ * 90}ms`;
          target.classList.replace("waiting", "arrived");
          reveal.unobserve(target);
        }
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    waiting.forEach((el) => reveal.observe(el));

    const onScreen = new Set<HTMLElement>();
    const rows = [...document.querySelectorAll<HTMLElement>("[data-run]")].flatMap((el) => el.getAnimations());
    let frame = 0;
    let lastY = scrollY;
    let boost = 0;
    const update = () => {
      frame = 0;
      for (const el of onScreen) {
        const { top, height } = el.getBoundingClientRect();
        const end = el.dataset.scene === "end" ? innerHeight - height : innerHeight * 0.45 - height * 0.5;
        el.style.setProperty("--p", Math.max(0, Math.min(1, (innerHeight - top) / Math.max(1, innerHeight - end))).toFixed(3));
      }
      boost = boost * 0.9 + Math.min(7, Math.abs(scrollY - lastY) * 0.09) * 0.25;
      lastY = scrollY;
      rows.forEach((r) => (r.playbackRate = 1 + boost));
      if (boost > 0.03) queue();
    };
    const queue = () => (frame ||= requestAnimationFrame(update));
    const scenes = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (isIntersecting) onScreen.add(target as HTMLElement);
          else onScreen.delete(target as HTMLElement);
        }
        queue();
      },
      { rootMargin: "20% 0px" },
    );
    document.querySelectorAll<HTMLElement>("[data-scene]").forEach((el) => scenes.observe(el));

    let tilted: HTMLElement | null = null;
    const level = () => {
      tilted?.style.removeProperty("--rx");
      tilted?.style.removeProperty("--ry");
      tilted = null;
    };
    const tilt = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const el = (e.target as Element).closest?.<HTMLElement>("[data-tilt]") ?? null;
      if (el !== tilted) level();
      if (!el) return;
      tilted = el;
      const box = el.getBoundingClientRect();
      el.style.setProperty("--ry", `${(((e.clientX - box.left) / box.width) * 2 - 1) * 11}deg`);
      el.style.setProperty("--rx", `${(1 - ((e.clientY - box.top) / box.height) * 2) * 9}deg`);
    };
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    addEventListener("pointermove", tilt, { passive: true });
    document.documentElement.addEventListener("pointerleave", level);

    return () => {
      reveal.disconnect();
      scenes.disconnect();
      cancelAnimationFrame(frame);
      level();
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
      removeEventListener("pointermove", tilt);
      document.documentElement.removeEventListener("pointerleave", level);
    };
  }, [pathname]);

  return null;
}
