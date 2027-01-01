/**
 * The main 3D scene. One picture covers the screen while its section is in view.
 *   Chapter 0      all five objects circle the photo, passing in front of it and behind it.
 *   Chapters 1-5   each object in turn comes forward beside its topic.
 * With only chapter 0 (the About page) the objects simply keep circling.
 */
import { CircleGeometry, Color, Group, InstancedMesh, MathUtils, Mesh, MeshBasicMaterial, Object3D, Raycaster, Vector2 } from "three";
import { TOPIC_SLUGS } from "@/lib/content/types";
import { beadGeometry, beadMaterials, makeThing } from "./objects";
import { watchSpeed } from "./speed";
import { DISTANCE, makeStudio, UNITS_HIGH } from "./studio";

const { clamp, lerp, smoothstep } = MathUtils;

interface Parts {
  stage: HTMLElement;
  canvas: HTMLCanvasElement;
  photo: HTMLElement;
  chapters: HTMLElement[];
  /** Called once the first frame is on screen. */
  onReady: () => void;
  /** Called if the device is too slow. The still pictures take over. */
  onGiveUp: () => void;
}

export function startOrbit({ stage, canvas, photo, chapters, onReady, onGiveUp }: Parts) {
  const studio = makeStudio(canvas);
  const { renderer, scene, camera } = studio;
  const things = TOPIC_SLUGS.map((slug, i) => {
    const thing = makeThing(slug);
    scene.add(thing.root);
    return { ...thing, spin: 0, push: 0, phase: (i / TOPIC_SLUGS.length) * Math.PI * 2 };
  });

  // An invisible disc where the photo is. It hides whatever passes behind the photo.
  const mask = new Mesh(new CircleGeometry(1, 64), new MeshBasicMaterial({ colorWrite: false }));
  mask.renderOrder = -1;
  scene.add(mask);

  const beads = new Group();
  const geometry = beadGeometry();
  const helper = new Object3D();
  const layers = beadMaterials().map((material, m) => {
    const mesh = new InstancedMesh(geometry, material, 16);
    for (let i = 0; i < 16; i++) {
      const a = (i + m * 0.37) * 2.399;
      helper.position.set(Math.cos(a) * (2 + ((i * 7 + m * 3) % 11) * 0.45), ((i * 5 + m * 2) % 16) * 0.75 - 6, -1.5 - ((i * 3 + m) % 5) * 1.1);
      helper.scale.setScalar(0.03 + ((i * 11 + m * 5) % 7) * 0.014);
      helper.updateMatrix();
      mesh.setMatrixAt(i, helper.matrix);
    }
    beads.add(mesh);
    return mesh;
  });
  scene.add(beads);

  let width = 0;
  let height = 0;
  let ratio = Math.min(devicePixelRatio, innerWidth < 800 ? 1.5 : 1.75);
  const fit = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  fit();
  const sizes = new ResizeObserver(fit);
  sizes.observe(canvas);

  const grounds = chapters.map((c) => new Color(getComputedStyle(c).getPropertyValue("--ground").trim() || "#06352d"));
  const mixed = new Color();

  // Pointer: the whole scene leans towards it, and objects can be pushed round.
  const pointer = new Vector2();
  const lean = new Vector2();
  const ray = new Raycaster();
  let dragging = -1;
  let lastX = 0;
  const hit = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    ray.setFromCamera(new Vector2(((e.clientX - box.left) / box.width) * 2 - 1, -((e.clientY - box.top) / box.height) * 2 + 1), camera);
    return things.findIndex((t) => ray.intersectObject(t.root, true).length > 0);
  };
  const move = (e: PointerEvent) => {
    pointer.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    if (dragging >= 0) {
      things[dragging]!.push += (e.clientX - lastX) * 0.0022;
      lastX = e.clientX;
    }
  };
  const down = (e: PointerEvent) => {
    if ((e.target as Element).closest("a, button")) return;
    dragging = hit(e);
    lastX = e.clientX;
    if (dragging < 0) return;
    things[dragging]!.push += 0.09;
    if (e.pointerType === "mouse") e.preventDefault();
  };
  const up = () => (dragging = -1);
  addEventListener("pointermove", move, { passive: true });
  addEventListener("pointerup", up);
  addEventListener("pointercancel", up);
  stage.addEventListener("pointerdown", down);

  /** 0 at the first chapter, 1 at the second, and so on, measured at the middle of the screen. */
  const progress = () => {
    const middle = innerHeight / 2;
    const centres = chapters.map((c) => {
      const box = c.getBoundingClientRect();
      return box.top + box.height / 2 - middle;
    });
    const next = centres.findIndex((c) => c > 0);
    if (next === 0) return 0;
    if (next < 0) return chapters.length - 1;
    return next - 1 + -centres[next - 1]! / (centres[next]! - centres[next - 1]!);
  };

  const speed = watchSpeed();
  let frame = 0;
  let seconds = 0;
  let before = performance.now();
  let ready = false;
  let entrance = 0;

  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    const gap = Math.min(0.05, (now - before) / 1000);
    before = now;
    seconds += gap;
    entrance = Math.min(1, entrance + gap / 1.5);

    const p = progress();
    const wide = UNITS_HIGH * camera.aspect;
    const unit = UNITS_HIGH / height;
    const screen = canvas.getBoundingClientRect();
    const frameBox = photo.getBoundingClientRect();
    const px = (frameBox.left + frameBox.width / 2 - screen.left - width / 2) * unit;
    const py = -(frameBox.top + frameBox.height / 2 - screen.top - height / 2) * unit;
    const radius = (frameBox.width / 2) * unit;
    mask.position.set(px, py, 0);
    mask.scale.setScalar(radius);

    lean.lerp(pointer, 1 - Math.exp(-gap * 5));
    const phone = camera.aspect < 0.85;

    things.forEach((t, i) => {
      // Where the object is while it circles the photo.
      const pop = 1 - (1 - clamp(entrance * 1.7 - i * 0.14, 0, 1)) ** 3;
      const angle = t.phase + seconds * 0.32;
      const depth = Math.sin(angle);
      const reach = radius * (phone ? 1.02 : 1.24) * (0.4 + pop * 0.6);
      const ox = px + Math.cos(angle) * reach;
      const oy = py - depth * radius * 0.46 + Math.cos(angle + 0.7) * radius * 0.34;
      const oz = depth * 1.5;
      const os = radius * (phone ? 0.3 : 0.34) * pop;

      // Where it is for its own chapter. It waits for a moment, then leaves with the page.
      const away = p - (i + 1);
      const held = Math.sign(away) * Math.max(0, Math.abs(away) - 0.22) * 1.28;
      const side = i % 2 === 0 ? 1 : -1;
      const cx = phone ? 0 : side * wide * 0.235;
      const cy = (phone ? UNITS_HIGH * 0.17 : 0) + held * UNITS_HIGH * 1.05 + Math.sin(seconds * 1.1 + i) * 0.07;
      const cs = Math.min(UNITS_HIGH * (phone ? 0.17 : 0.285), wide * (phone ? 0.34 : 0.17));

      const k = smoothstep(p, 0.12, 0.88);
      t.root.position.set(lerp(ox, cx, k) + lean.x * 0.12 * (1 + oz * 0.3), lerp(oy, cy, k) - lean.y * 0.1, lerp(oz, 0, k));
      t.root.scale.setScalar(lerp(os, cs, k));
      t.push *= Math.exp(-gap * 1.5);
      t.spin += t.push * gap * 60;
      const sway = Math.sin(seconds * 0.7 + t.phase) * 0.35;
      t.root.rotation.set(lean.y * 0.28 + away * k * 0.5, t.spin + sway + lean.x * 0.45 + away * k * 2.6 + (1 - pop) * 4, Math.sin(seconds * 0.9 + i) * 0.06);
      t.root.visible = os > 0.01 && Math.abs(t.root.position.y) < UNITS_HIGH;
      if (t.root.visible) t.tick?.(seconds + i);
    });
    beads.position.set(-lean.x * 0.25, (p * 1.7) % 3, 0);
    beads.rotation.z = Math.sin(seconds * 0.12) * 0.1;

    if (grounds.length > 1) {
      const from = Math.min(grounds.length - 2, Math.floor(p));
      mixed.copy(grounds[from]!).lerp(grounds[from + 1]!, smoothstep(p - from, 0.3, 0.7));
      stage.style.backgroundColor = `#${mixed.getHexString()}`;
    }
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

  camera.position.z = DISTANCE;
  const play = () => {
    cancelAnimationFrame(frame);
    before = performance.now();
    speed.reset();
    frame = requestAnimationFrame(draw);
  };
  let inView = false;
  const update = () => (inView && !document.hidden ? play() : cancelAnimationFrame(frame));
  const view = new IntersectionObserver(([entry]) => {
    inView = entry!.isIntersecting;
    update();
  });
  // Compile the materials away from the main thread where the browser can, so the page doesn't stutter.
  let live = true;
  renderer.compileAsync(scene, camera).then(() => live && view.observe(stage));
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
    stage.removeEventListener("pointerdown", down);
    stage.style.backgroundColor = "";
    layers.forEach((l) => l.dispose());
    studio.dispose();
  };
}
