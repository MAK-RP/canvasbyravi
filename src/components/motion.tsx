"use client";

/**
 * All scroll motion, in one place and one animation frame.
 *   data-reveal   fades and lifts in once, the first time it is seen
 *   data-scene    gets --p, from 0 to 1, as it travels up the screen
 * Without JavaScript, or with reduced motion, everything is simply visible and finished.
 */
import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Only hide what is still below the screen, so nothing that was already visible flickers.
    const waiting = [...document.querySelectorAll<HTMLElement>("[data-reveal]")].filter((el) => el.getBoundingClientRect().top > innerHeight * 0.92);
    waiting.forEach((el) => el.classList.add("waiting"));
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          target.classList.remove("waiting");
          target.classList.add("arrived");
          reveal.unobserve(target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    waiting.forEach((el) => reveal.observe(el));

    const onScreen = new Set<HTMLElement>();
    let frame = 0;
    const update = () => {
      frame = 0;
      const h = innerHeight;
      for (const el of onScreen) {
        const { top, height } = el.getBoundingClientRect();
        const mode = el.dataset.scene;
        // "pinned" scenes finish as they reach the top. Others finish near the middle of the screen.
        const end = mode === "pinned" ? 0 : mode === "end" ? h - height : h * 0.5 - height * 0.5;
        const p = Math.max(0, Math.min(1, (h - top) / Math.max(1, h - end)));
        el.style.setProperty("--p", p.toFixed(3));
      }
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
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);

    return () => {
      reveal.disconnect();
      scenes.disconnect();
      cancelAnimationFrame(frame);
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
    };
  }, [pathname]);

  return null;
}
