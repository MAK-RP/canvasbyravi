// Builds dist/preview/index.html: every page in one file, with its pictures beside it, for sharing a design preview without hosting.
import { rm, cp, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const shim = (name) => path.join(root, "scripts/preview", name);

const { outputFiles } = await build({
  entryPoints: [shim("main.tsx")],
  bundle: true,
  write: false,
  minify: true,
  format: "iife",
  jsx: "automatic",
  target: "es2022",
  define: { "process.env.NODE_ENV": '"production"', "process.env.NEXT_PUBLIC_SITE_URL": "undefined", "process.env.NEXT_PUBLIC_SITE_INDEXABLE": "undefined", "process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY": "undefined", "process.env.NEXT_PUBLIC_DESIGN_PREVIEW": '"true"' },
  alias: { "next/link": shim("link.tsx"), "next/navigation": shim("navigation.ts"), "next/script": shim("script.tsx"), "@/lib/search-index": shim("search-index.ts") },
});
const script = outputFiles[0].text.replaceAll("</script", "<\\/script");
const css = await readFile(path.join(root, "src/styles/site.css"), "utf8");

await mkdir(path.join(root, "dist/preview"), { recursive: true });
await writeFile(
  path.join(root, "dist/preview/index.html"),
  `<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<title>Canvas by Ravi</title>
<meta name="claude:search" content="A working preview of a blog and video website about finance, business, governance, fraud and security, philosophy, yoga and learning. Visitors scroll past six 3D objects that circle a portrait and come forward in turn, read and search sample articles, browse videos and try the article form. Light pastel grounds with soft gold. Also: personal blog, creator site, 3D portfolio.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hind:wght@400;500;600;700&family=Rozha+One&display=swap">
<style>${css}</style>
</head>
<body>
<div id="root"></div>
<script>${script}</script>
</body>
</html>
`,
);
for (const folder of ["images", "objects", "videos"]) await rm(path.join(root, "dist/preview", folder), { recursive: true, force: true });
for (const folder of ["images", "objects", "videos"]) await cp(path.join(root, "public", folder), path.join(root, "dist/preview", folder), { recursive: true });
console.log("Wrote dist/preview/index.html");
