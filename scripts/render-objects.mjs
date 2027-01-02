// Draws the still pictures of the 3D objects in public/objects. Run it after changing src/three/objects.ts.
// They are what visitors see before the 3D starts, on article cards, and when 3D is not available.
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { build } from "esbuild";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TOPICS = ["finance-investing", "governance-risk", "fraud-information-security", "mind-life-spirituality", "yoga-fitness", "learning-personal-growth", "friend-circle"];
const ANGLES = [[0, 0], [0.14, -0.62], [-0.16, 0.6]];

const { outputFiles } = await build({
  stdin: {
    resolveDir: root,
    loader: "ts",
    contents: `
      import { makeThing } from "./src/three/objects";
      import { makeStudio, UNITS_HIGH } from "./src/three/studio";
      const canvas = document.querySelector("canvas")!;
      const { renderer, scene, camera } = makeStudio(canvas, { preserveDrawingBuffer: true });
      renderer.setPixelRatio(1); renderer.setSize(2880, 2880);
      (window as any).shot = (topic, [x, y]) => {
        const { root, tick } = makeThing(topic);
        root.scale.setScalar(UNITS_HIGH / 2.95); root.rotation.set(x, y, 0); tick?.(0.9);
        scene.add(root); renderer.render(scene, camera);
        const url = canvas.toDataURL("image/png"); scene.remove(root); return url;
      };`,
  },
  bundle: true,
  write: false,
  format: "iife",
  tsconfig: path.join(root, "tsconfig.json"),
});

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage();
page.on("pageerror", (e) => console.error(e.message));
await page.setContent("<canvas></canvas>");
await page.addScriptTag({ content: outputFiles[0].text });
const out = path.join(root, "public/objects");
await mkdir(out, { recursive: true });
for (const topic of TOPICS)
  for (const [i, angle] of ANGLES.entries()) {
    const url = await page.evaluate(([t, a]) => window.shot(t, a), [topic, angle]);
    // The largest size is for sharp screens, and only the front view is ever shown that big.
    for (const width of i === 0 ? [360, 720, 1440] : [360, 720])
      await sharp(Buffer.from(url.split(",")[1], "base64")).resize(width).webp({ quality: 86, alphaQuality: 92 }).toFile(path.join(out, `${topic}-${i}-${width}.webp`));
    // Share images can't use WebP, and Friend Circle has none.
    if (i === 0 && topic !== "friend-circle") await sharp(Buffer.from(url.split(",")[1], "base64")).resize(1000).png({ palette: true, quality: 90 }).toFile(path.join(root, "src/lib/share", `${topic}.png`));
  }
await browser.close();
console.log("Wrote the pictures in public/objects and src/lib/share");
