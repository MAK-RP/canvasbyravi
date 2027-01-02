// Saves the largest picture YouTube has of each video in content/videos.json, in two sizes, to public/videos.
// Run it after adding a video: npm run stills (behind a proxy, set NODE_USE_ENV_PROXY=1).
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// Upright pictures exist only for Shorts. The others are the usual wide ones.
const SOURCES = { long: ["maxresdefault", "hq720"], short: ["oar2"] };
const SIZES = { long: [[1280, 720, "-hd"], [720, 405, ""]], short: [[720, 1280, "-hd"], [360, 640, ""]] };

const videos = JSON.parse(await readFile(path.join(root, "content/videos.json"), "utf8"));
for (const { id, format } of videos) {
  let picture;
  for (const name of SOURCES[format]) {
    const response = await fetch(`https://i.ytimg.com/vi/${id}/${name}.jpg`);
    if (response.ok && (picture = Buffer.from(await response.arrayBuffer()))) break;
  }
  if (!picture) {
    console.error(`No large picture for ${id}`);
    process.exitCode = 1;
    continue;
  }
  for (const [width, height, suffix] of SIZES[format])
    await sharp(picture).resize(width, height, { fit: "cover" }).sharpen({ sigma: 0.5 }).webp({ quality: 80 }).toFile(path.join(root, "public/videos", `${id}${suffix}.webp`));
}
console.log(`Checked ${videos.length} videos`);
