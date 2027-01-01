/** One object on its own, which turns slowly, leans towards the pointer and can be spun by hand. */
import type { TopicSlug } from "@/lib/content/types";
import { makeThing } from "./objects";
import { watchSpeed } from "./speed";
import { makeStudio, UNITS_HIGH } from "./studio";

export function startSingle(canvas: HTMLCanvasElement, topic: TopicSlug, onReady: () => void, onGiveUp: () => void) {
  const studio = makeStudio(canvas);
  const { renderer, scene, camera } = studio;
  const { root, tick } = makeThing(topic);
  scene.add(root);
  let ratio = Math.min(devicePixelRatio, 1.75);
  const fit = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    root.scale.setScalar((UNITS_HIGH / 2.95) * Math.min(1, w / h));
  };
  fit();
  const sizes = new ResizeObserver(fit);
  sizes.observe(canvas);

  let aimX = 0, aimY = 0, x = 0, y = 0, spin = 0, push = 0.16, held = false, lastX = 0;
  const move = (e: PointerEvent) => {
    aimX = (e.clientX / innerWidth) * 2 - 1;
    aimY = (e.clientY / innerHeight) * 2 - 1;
    if (held) {
      push += (e.clientX - lastX) * 0.0024;
      lastX = e.clientX;
    }
  };
  const down = (e: PointerEvent) => {
    held = true;
    lastX = e.clientX;
    push += 0.07;
  };
  const up = () => (held = false);
  addEventListener("pointermove", move, { passive: true });
  addEventListener("pointerup", up);
  addEventListener("pointercancel", up);
  canvas.addEventListener("pointerdown", down);

  const speed = watchSpeed();
  let frame = 0, seconds = 0, before = performance.now(), ready = false;
  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    const gap = Math.min(0.05, (now - before) / 1000);
    before = now;
    seconds += gap;
    const ease = 1 - Math.exp(-gap * 5);
    x += (aimX - x) * ease;
    y += (aimY - y) * ease;
    push *= Math.exp(-gap * 1.5);
    spin += push * gap * 60;
    root.rotation.set(y * 0.25, Math.sin(seconds * 0.6) * 0.45 + x * 0.4 + spin, 0);
    root.position.y = Math.sin(seconds * 1.2) * 0.08;
    tick?.(seconds);
    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      onReady();
    }
    const verdict = speed(now);
    if (verdict === "lower" && ratio > 1) {
      ratio = 1;
      fit();
    } else if (verdict === "stop") {
      cancelAnimationFrame(frame);
      onGiveUp();
    }
  };
  let inView = false;
  const update = () => {
    cancelAnimationFrame(frame);
    if (!inView || document.hidden) return;
    before = performance.now();
    speed.reset();
    frame = requestAnimationFrame(draw);
  };
  const view = new IntersectionObserver(([entry]) => {
    inView = entry!.isIntersecting;
    update();
  });
  let live = true;
  renderer.compileAsync(scene, camera).then(() => live && view.observe(canvas));
  document.addEventListener("visibilitychange", update);
  return () => {
    live = false;
    cancelAnimationFrame(frame);
    view.disconnect();
    sizes.disconnect();
    document.removeEventListener("visibilitychange", update);
    removeEventListener("pointermove", move);
    removeEventListener("pointerup", up);
    removeEventListener("pointercancel", up);
    canvas.removeEventListener("pointerdown", down);
    studio.dispose();
  };
}
