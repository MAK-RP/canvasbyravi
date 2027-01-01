/**
 * The five topic objects, built from code. No model files are downloaded.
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

function chart(): Thing {
  const root = new Group();
  const up = gloss("#0fae74");
  const down = gloss("#f2432b");
  const ivory = gloss("#fff3dc", 0.4);
  add(root, new RoundedBoxGeometry(2.25, 0.16, 0.8, 4, 0.07), ivory, 0, -0.98, 0);
  const bars: [number, number, number, Material][] = [[-0.86, -0.5, 0.5, up], [-0.43, -0.32, 0.56, down], [0, -0.1, 0.78, up], [0.43, 0.02, 0.5, down], [0.86, 0.34, 0.92, up]];
  const wick = new CylinderGeometry(0.028, 0.028, 1, 12);
  const candles = bars.map(([x, y, h, m]) => {
    const g = new Group();
    add(g, new RoundedBoxGeometry(0.29, h, 0.29, 4, 0.05), m);
    add(g, wick, ivory).scale.y = h + 0.42;
    g.position.set(x, y, 0);
    root.add(g);
    return g;
  });
  const path = new CatmullRomCurve3([new Vector3(-1.1, -0.42, 0.42), new Vector3(-0.5, 0.06, 0.42), new Vector3(-0.1, -0.06, 0.42), new Vector3(0.45, 0.52, 0.42), new Vector3(0.95, 0.98, 0.42)]);
  const gold = metal("#ffc04a");
  add(root, new TubeGeometry(path, 60, 0.05, 12), gold);
  const tip = add(root, new ConeGeometry(0.14, 0.28, 24), gold, 1.02, 1.05, 0.42);
  tip.rotation.z = -0.83;
  root.rotation.y = -0.42;
  root.rotation.x = 0.12;
  return { root, tick: (t) => candles.forEach((c, i) => (c.position.y = bars[i]![1] + Math.sin(t * 1.5 + i * 1.1) * 0.045)) };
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

const MAKERS: Record<TopicSlug, () => Thing> = { finance: coins, markets: chart, security: lock, spirituality: lotus, life: compass };

/** The object inside an extra group, so its owner can move and spin it freely. */
export function makeThing(topic: TopicSlug): Thing {
  const { root, tick } = MAKERS[topic]();
  const outer = new Group();
  outer.add(root);
  return { root: outer, tick };
}

/** Gold dust that drifts through a scene. */
export const beadGeometry = () => new SphereGeometry(1, 16, 12);
export const beadMaterials = () => [metal("#ffc04a"), gloss("#ff8a5c"), gloss("#fff3dc")];
