/**
 * The seven topic objects, built from code. No model files are downloaded.
 * Each fits in a ball of radius 1.2 around its own centre and faces the camera (+z).
 */
import {
  BoxGeometry, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, ConeGeometry, CylinderGeometry, DoubleSide, Float32BufferAttribute,
  Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, PointLight, SphereGeometry, SRGBColorSpace,
  TorusGeometry, TubeGeometry, Vector2, Vector3, type Material,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { TopicSlug } from "@/lib/content/types";

export interface Thing {
  root: Group;
  /** Small movements that belong to the object itself, such as a flame. */
  tick?: (seconds: number) => void;
}

const metal = (color: string, roughness = 0.26) => new MeshStandardMaterial({ color, metalness: 1, roughness });
const gloss = (color: string, roughness = 0.32) => new MeshStandardMaterial({ color, metalness: 0.05, roughness, envMapIntensity: 0.55 });
const add = (parent: Group, geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0) => {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
};
const lathe = (points: [number, number][], segments = 72) => toCreasedNormals(new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), segments), 0.6);

/** The rupee sign, as a small relief lying on a coin. */
function rupee(material: Material) {
  const g = new Group();
  const bar = new BoxGeometry(0.46, 0.065, 0.05);
  add(g, bar, material, 0, 0.3);
  add(g, bar, material, 0, 0.13);
  const bowl = add(g, new TorusGeometry(0.16, 0.034, 8, 24, Math.PI), material, 0, 0.14);
  bowl.rotation.z = -Math.PI / 2;
  add(g, new BoxGeometry(0.2, 0.065, 0.05), material, -0.1, -0.02);
  const leg = add(g, new BoxGeometry(0.075, 0.46, 0.05), material, 0.02, -0.2);
  leg.rotation.z = 0.68;
  return g;
}

const COIN = (): BufferGeometry => lathe([[0, -0.055], [0.6, -0.055], [0.64, -0.09], [0.76, -0.09], [0.8, -0.06], [0.8, 0.06], [0.76, 0.09], [0.64, 0.09], [0.6, 0.055], [0, 0.055]]);

function coins(): Thing {
  const root = new Group();
  const gold = metal("#ffc04a");
  const dark = metal("#e09a22", 0.34);
  const geometry = COIN();
  const coin = (x: number, y: number, z: number, signed = false) => {
    const g = new Group();
    g.add(new Mesh(geometry, gold));
    if (signed) {
      const sign = rupee(dark);
      sign.rotation.x = -Math.PI / 2;
      sign.position.y = 0.07;
      g.add(sign);
    }
    g.position.set(x, y, z);
    root.add(g);
    return g;
  };
  const pile = new Group();
  root.add(pile);
  for (let i = 0; i < 6; i++) {
    const c = coin(-0.28 + Math.sin(i * 2.1) * 0.05, -0.95 + i * 0.185, -0.25 + Math.cos(i * 1.7) * 0.05, i === 5);
    c.rotation.y = i;
    pile.add(c);
  }
  const front = coin(0.55, -0.28, 0.5, true);
  front.rotation.set(Math.PI / 2 - 0.16, 0, -0.16);
  const top = coin(0.2, 0.72, 0.05, true);
  top.rotation.set(1.1, 0.2, 0.5);
  top.scale.setScalar(0.72);
  root.rotation.x = 0.26;
  return { root, tick: (t) => { top.position.y = 0.74 + Math.sin(t * 1.6) * 0.07; top.rotation.z = 0.5 + Math.sin(t * 0.8) * 0.5; } };
}

/** A business that grows: five steps, each taller than the last, under a rising arrow. */
function growth(): Thing {
  const root = new Group();
  const ivory = gloss("#fff3dc", 0.4);
  add(root, new RoundedBoxGeometry(2.25, 0.16, 0.8, 4, 0.07), ivory, 0, -0.98, 0);
  const colours = ["#35c7a5", "#1fa3e0", "#2f6df0", "#6a4df0", "#f2622b"];
  const bars = colours.map((c, i) => {
    const h = 0.42 + i * 0.3;
    const bar = add(root, new RoundedBoxGeometry(0.34, h, 0.42, 4, 0.06), gloss(c), -0.88 + i * 0.44, -0.9 + h / 2);
    return { bar, h };
  });
  const path = new CatmullRomCurve3([new Vector3(-1.1, -0.2, 0.34), new Vector3(-0.5, 0.18, 0.34), new Vector3(0.1, 0.36, 0.34), new Vector3(0.9, 1, 0.34)]);
  const gold = metal("#ffc04a");
  add(root, new TubeGeometry(path, 60, 0.05, 12), gold);
  add(root, new ConeGeometry(0.14, 0.28, 24), gold, 0.98, 1.07, 0.34).rotation.z = -0.85;
  root.rotation.set(0.12, -0.42, 0);
  return {
    root,
    tick: (t) =>
      bars.forEach(({ bar, h }, i) => {
        const s = 1 + Math.sin(t * 1.5 + i * 0.9) * 0.05;
        bar.scale.y = s;
        bar.position.y = -0.9 + (h * s) / 2;
      }),
  };
}

/** Brass scales that tip a little and settle again. */
function scales(): Thing {
  const root = new Group();
  const brass = metal("#f2b04a", 0.22);
  const wood = gloss("#8a3d1f", 0.35);
  add(root, lathe([[0, 0], [0.62, 0], [0.64, 0.08], [0.56, 0.16], [0, 0.18]]), wood, 0, -1.12);
  add(root, lathe([[0, 0], [0.2, 0], [0.12, 0.12], [0.065, 0.3], [0.06, 1.5], [0.1, 1.58], [0.06, 1.66], [0, 1.66]]), brass, 0, -0.96);
  add(root, new SphereGeometry(0.12, 32, 24), brass, 0, 0.86);
  const beam = new Group();
  const arm = new CatmullRomCurve3([new Vector3(-0.92, 0.02, 0), new Vector3(-0.45, 0.1, 0), new Vector3(0, 0, 0), new Vector3(0.45, 0.1, 0), new Vector3(0.92, 0.02, 0)]);
  add(beam, new TubeGeometry(arm, 60, 0.05, 12), brass);
  beam.position.y = 0.66;
  root.add(beam);
  const bowl = lathe([[0, -0.16], [0.2, -0.13], [0.36, -0.03], [0.4, 0.03], [0.36, 0.03], [0.2, -0.07], [0, -0.1]]);
  const string = new CylinderGeometry(0.012, 0.012, 1, 8);
  const pans = [-1, 1].map((side) => {
    const pan = new Group();
    add(pan, bowl, brass, 0, -0.84);
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + 0.5;
      const end = new Vector3(Math.cos(a) * 0.37, -0.82, Math.sin(a) * 0.37);
      const line = add(pan, string, brass, end.x / 2, end.y / 2, end.z / 2);
      line.scale.y = end.length();
      line.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), end.clone().normalize());
    }
    if (side < 0) add(pan, new RoundedBoxGeometry(0.3, 0.3, 0.3, 4, 0.05), gloss("#2f8f5b"), 0, -0.76).rotation.y = 0.5;
    else add(pan, new SphereGeometry(0.18, 32, 24), gloss("#f2622b"), 0, -0.76);
    root.add(pan);
    return { pan, side };
  });
  const tip = (angle: number) => {
    beam.rotation.z = angle;
    pans.forEach(({ pan, side }) => pan.position.set(Math.cos(angle) * 0.92 * side, 0.68 + Math.sin(angle) * 0.92 * side, 0));
  };
  tip(0.08);
  root.rotation.set(0.14, -0.3, 0);
  return { root, tick: (t) => tip(Math.sin(t * 0.9) * 0.13) };
}

/** A rolled yoga mat with a kettlebell in front of it. */
function fitness(): Thing {
  const root = new Group();
  const turns: Vector3[] = [];
  for (let i = 0; i <= 120; i++) {
    const a = (i / 120) * Math.PI * 7;
    const r = 0.08 + (i / 120) * 0.38;
    turns.push(new Vector3(Math.cos(a) * r, Math.sin(a) * r, 0));
  }
  const mat = new Group();
  const length = 2.1;
  // The roll is a spiral wall, drawn as a strip along the curve.
  const strip: number[] = [];
  const faces: number[] = [];
  const half = 0.03;
  turns.forEach((p, i) => {
    const r = Math.hypot(p.x, p.y);
    for (const s of [-half, half]) for (const z of [-length / 2, length / 2]) strip.push((p.x / r) * (r + s), (p.y / r) * (r + s), z);
    if (i === 0) return;
    const a = (i - 1) * 4, b = i * 4;
    faces.push(a + 2, b + 2, a + 3, b + 2, b + 3, a + 3, a, a + 1, b, b, a + 1, b + 1, a + 1, a + 3, b + 1, b + 1, a + 3, b + 3, a, b, a + 2, b, b + 2, a + 2);
  });
  const roll = new BufferGeometry();
  roll.setAttribute("position", new Float32BufferAttribute(strip, 3));
  roll.setIndex(faces);
  const purple = gloss("#7d4be0", 0.6);
  purple.side = DoubleSide;
  add(mat, toCreasedNormals(roll, 0.5), purple);
  const strap = gloss("#ffd778", 0.4);
  for (const z of [-0.55, 0.55]) add(mat, new CylinderGeometry(0.5, 0.5, 0.12, 64, 1, true), strap, 0, 0, z).rotation.x = Math.PI / 2;
  mat.rotation.y = Math.PI / 2 - 0.5;
  mat.position.set(0.1, -0.5, -0.45);
  root.add(mat);
  const bell = new Group();
  const iron = gloss("#ff6f4a", 0.28);
  add(bell, lathe([[0, -0.5], ...Array.from({ length: 22 }, (_, i): [number, number] => [Math.sin(0.5 + (i / 21) * 2.64) * 0.55, -Math.cos(0.5 + (i / 21) * 2.64) * 0.55 - 0.05])]), iron);
  const grip = new CatmullRomCurve3([new Vector3(-0.27, 0.2, 0), new Vector3(-0.38, 0.62, 0), new Vector3(-0.2, 0.9, 0), new Vector3(0.2, 0.9, 0), new Vector3(0.38, 0.62, 0), new Vector3(0.27, 0.2, 0)]);
  add(bell, new TubeGeometry(grip, 60, 0.085, 16), metal("#e6ecf5", 0.18));
  const badge = add(bell, new CylinderGeometry(0.2, 0.2, 0.04, 48), gloss("#fff3dc", 0.4), 0, -0.08, 0.52);
  badge.rotation.x = Math.PI / 2;
  bell.position.set(0.16, -0.44, 0.62);
  root.add(bell);
  root.rotation.set(0.22, -0.16, 0);
  root.position.y = 0.12;
  const holder = new Group();
  holder.add(root);
  return { root: holder, tick: (t) => { bell.position.y = -0.42 + Math.abs(Math.sin(t * 1.3)) * 0.12; bell.rotation.z = Math.sin(t * 1.3) * 0.07; } };
}

function lock(): Thing {
  const root = new Group();
  const steel = metal("#e6ecf5", 0.16);
  const body = gloss("#ff9500", 0.22);
  add(root, new RoundedBoxGeometry(1.72, 1.36, 0.66, 6, 0.2), body, 0, -0.42);
  const bow: Vector3[] = [new Vector3(-0.52, 0, 0)];
  for (let i = 0; i <= 16; i++) bow.push(new Vector3(Math.cos(Math.PI * (1 - i / 16)) * 0.52, 0.5 + Math.sin((Math.PI * i) / 16) * 0.52, 0));
  bow.push(new Vector3(0.52, 0, 0));
  const shackle = add(root, new TubeGeometry(new CatmullRomCurve3(bow), 80, 0.135, 20), steel, 0, 0.14);
  const plate = add(root, lathe([[0, -0.03], [0.4, -0.03], [0.43, 0], [0.4, 0.03], [0, 0.03]]), steel, 0, -0.42, 0.34);
  plate.rotation.x = Math.PI / 2;
  const hole = gloss("#1b0d14", 0.6);
  add(root, new CylinderGeometry(0.115, 0.115, 0.03, 32), hole, 0, -0.35, 0.37).rotation.x = Math.PI / 2;
  add(root, new BoxGeometry(0.1, 0.26, 0.03), hole, 0, -0.5, 0.37);
  root.rotation.set(0.08, -0.36, 0.06);
  return { root, tick: (t) => (shackle.position.y = 0.14 + Math.max(0, Math.sin(t * 1.3)) ** 8 * 0.09) };
}

function petal(length: number, width: number) {
  const g = new PlaneGeometry(1, 1, 10, 16);
  const p = g.getAttribute("position");
  const colours: number[] = [];
  const tip = new Color("#f0186a");
  const base = new Color("#ffb3c9");
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 2;
    const v = p.getY(i) + 0.5;
    const w = Math.sin(Math.PI * Math.min(1, 0.06 + v * 0.94) ** 0.85) * width;
    p.setXYZ(i, u * w, v * length, length * 0.38 * v * v - (u * u - 1) * -w * 0.55);
    const c = base.clone().lerp(tip, v ** 1.1);
    colours.push(c.r, c.g, c.b);
  }
  g.setAttribute("color", new Float32BufferAttribute(colours, 3));
  g.computeVertexNormals();
  return g;
}

function lotus(): Thing {
  const root = new Group();
  const pink = new MeshStandardMaterial({ vertexColors: true, roughness: 0.5, envMapIntensity: 0.5, side: DoubleSide });
  const rings: [number, number, number, number][] = [[12, 1.16, 0.3, 1.24], [10, 1.05, 0.3, 0.86], [8, 0.88, 0.27, 0.48]];
  const petals: { mesh: Mesh; open: number; ring: number }[] = [];
  rings.forEach(([count, length, width, open], r) => {
    const geometry = petal(length, width);
    for (let i = 0; i < count; i++) {
      const arm = new Group();
      arm.rotation.y = ((i + r * 0.5) / count) * Math.PI * 2;
      const mesh = new Mesh(geometry, pink);
      mesh.position.z = 0.16;
      mesh.rotation.x = open;
      arm.add(mesh);
      root.add(arm);
      petals.push({ mesh, open, ring: r });
    }
  });
  add(root, lathe([[0, 0], [0.2, 0.01], [0.36, 0.14], [0.42, 0.34], [0.37, 0.34], [0.3, 0.2], [0, 0.14]]), metal("#f0a93a", 0.24), 0, 0.02);
  const flame = new Group();
  const drop = (r: number, h: number, color: string) => {
    const pts = Array.from({ length: 20 }, (_, i) => new Vector2(Math.sin(Math.PI * (i / 19) ** 0.62) * r, (i / 19) * h));
    const m = new Mesh(new LatheGeometry(pts, 32), new MeshBasicMaterial({ color, toneMapped: false, transparent: true, opacity: 0.94, depthWrite: false }));
    flame.add(m);
    return m;
  };
  drop(0.085, 0.3, "#fff6cf").renderOrder = 2;
  drop(0.15, 0.56, "#ffc531").renderOrder = 1;
  drop(0.2, 0.78, "#ff7a1a");
  flame.position.y = 0.26;
  root.add(flame);
  const light = new PointLight("#ffa040", 3, 5, 1.6);
  light.position.set(0, 0.75, 0.1);
  root.add(light);
  const holder = new Group();
  root.position.y = -0.34;
  root.scale.setScalar(0.9);
  root.rotation.x = 0.5;
  holder.add(root);
  return {
    root: holder,
    tick: (t) => {
      const flick = Math.sin(t * 9) * 0.04 + Math.sin(t * 14.3) * 0.03;
      flame.scale.set(1 - flick, 1 + flick * 1.8, 1 - flick);
      flame.rotation.z = Math.sin(t * 3.1) * 0.07;
      light.intensity = 3 + flick * 14;
      petals.forEach(({ mesh, open, ring }) => (mesh.rotation.x = open + Math.sin(t * 0.9 + ring) * 0.06));
    },
  };
}

function dial() {
  const size = 512;
  const el = document.createElement("canvas");
  el.width = el.height = size;
  const c = el.getContext("2d")!;
  c.fillStyle = "#fff6e3";
  c.fillRect(0, 0, size, size);
  c.translate(size / 2, size / 2);
  for (let i = 0; i < 72; i++) {
    c.save();
    c.rotate((i / 72) * Math.PI * 2);
    c.fillStyle = "#16343f";
    const long = i % 18 === 0 ? 0 : i % 6 === 0 ? 30 : 14;
    if (long) c.fillRect(-2, -236, 4, long);
    c.restore();
  }
  c.font = "700 76px Georgia, serif";
  c.textAlign = "center";
  c.textBaseline = "middle";
  [["N", 0, -192], ["E", 192, 0], ["S", 0, 196], ["W", -188, 0]].forEach(([s, x, y]) => {
    c.fillStyle = s === "N" ? "#d63a22" : "#16343f";
    c.fillText(s as string, x as number, (y as number) + 4);
  });
  c.strokeStyle = "#c9b48a";
  c.lineWidth = 3;
  c.beginPath();
  c.arc(0, 0, 134, 0, 7);
  c.stroke();
  const texture = new CanvasTexture(el);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function compass(): Thing {
  const root = new Group();
  const brass = metal("#f2b04a", 0.22);
  const face = new Group();
  add(face, lathe([[0, -0.2], [0.86, -0.2], [1, -0.1], [1.04, 0], [1.04, 0.1], [0.99, 0.19], [0.9, 0.19], [0.88, 0.08], [0, 0.08]]), brass);
  const plate = add(face, new CylinderGeometry(0.885, 0.885, 0.01, 72), [brass, new MeshStandardMaterial({ map: dial(), roughness: 0.6, envMapIntensity: 0.5 }), brass] as unknown as Material, 0, 0.1);
  plate.rotation.y = Math.PI / 2;
  const needle = new Group();
  const half = (color: string, dir: 1 | -1) => {
    const m = new Mesh(toCreasedNormals(new ConeGeometry(0.115, 0.66, 4), 0.2), gloss(color, 0.25));
    m.rotation.x = (-Math.PI / 2) * dir;
    m.position.z = -0.33 * dir;
    m.scale.z = 0.45;
    needle.add(m);
  };
  half("#e2401f", 1);
  half("#17414f", -1);
  add(needle, new SphereGeometry(0.09, 24, 16), brass);
  needle.position.y = 0.2;
  face.add(needle);
  face.rotation.x = Math.PI / 2;
  root.add(face);
  add(root, new CylinderGeometry(0.1, 0.12, 0.2, 24), brass, 0, 1.1);
  add(root, new TorusGeometry(0.17, 0.04, 12, 40), brass, 0, 1.32);
  const holder = new Group();
  root.scale.setScalar(0.92);
  root.position.y = -0.12;
  root.rotation.set(-0.3, 0.34, -0.08);
  holder.add(root);
  return { root: holder, tick: (t) => (needle.rotation.y = 0.6 + Math.sin(t * 1.1) * 0.5 + Math.sin(t * 2.7) * 0.14) };
}

const MAKERS: Record<TopicSlug, () => Thing> = {
  "finance-investing": coins,
  "business-management": growth,
  "governance-risk": scales,
  "fraud-information-security": lock,
  "philosophy-spirituality": lotus,
  "yoga-fitness": fitness,
  "learning-personal-growth": compass,
};

/** The object inside an extra group, so its owner can move and spin it freely. */
export function makeThing(topic: TopicSlug): Thing {
  const { root, tick } = MAKERS[topic]();
  const outer = new Group();
  outer.add(root);
  return { root: outer, tick };
}

/** Gold dust that drifts through a scene. */
export const beadGeometry = () => new SphereGeometry(1, 16, 12);
export const beadMaterials = () => [metal("#ffc04a"), metal("#d9843a")];
