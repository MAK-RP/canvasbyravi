// Builds dist/preview/index.html: every page in one file, for sharing a design preview without hosting.
import { mkdir, readFile, writeFile } from "node:fs/promises";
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
<meta name="claude:search" content="A working preview of a blog and video website about finance, markets, information security, spirituality and life lessons. Visitors paint on the opening canvas, read and search sample articles, browse videos and try the article submission form. White ground with bright flat paint colours and a brushed rising sun. Also: personal blog, creator site, magazine.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anek+Latin:wdth,wght@75..125,100..800&family=Martel:wght@400;700&display=swap">
<style>${css}</style>
</head>
<body>
<div id="root"></div>
<script>${script}</script>
</body>
</html>
`,
);
console.log("Wrote dist/preview/index.html");
