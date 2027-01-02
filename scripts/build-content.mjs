// Reads /content, checks it, and writes src/generated/{content,search}.json.
// A mistake in an article's front matter stops the build with a clear message.
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { marked } from "marked";
import sanitizeHtml from "sanitize-html";
import { z } from "zod";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const topic = z.enum(["finance-investing", "business-management", "governance-risk", "fraud-information-security", "philosophy-spirituality", "yoga-fitness", "learning-personal-growth"]);
const writing = ["articles-analysis", "knowledge-learning", "notes-reflections", "book-learnings", "ideas-observations", "research-studies"];
const contributions = ["guest-contributions", "shared-perspectives", "knowledge-learning", "experiences-reflections", "conversations-interviews", "collaborations", "research-projects"];
// YAML turns bare dates into Date objects.
const day = z.preprocess((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v), z.iso.date());

const articleMeta = z.strictObject({
  title: z.string().min(8).max(110),
  summary: z.string().min(40).max(160),
  topic,
  type: z.string(),
  format: z.enum(["text", "audio", "video"]).optional(),
  locale: z.enum(["en", "hi"]).default("en"),
  author: z.strictObject({ name: z.string(), kind: z.enum(["ravi", "team", "reader"]), bio: z.string().optional(), url: z.url().optional() }),
  publishedAt: day,
  updatedAt: day.optional(),
  featured: z.boolean().default(false),
  sample: z.boolean().default(false),
  draft: z.boolean().default(false),
}).refine((a) => (a.author.kind === "reader" ? contributions : writing).includes(a.type), { path: ["type"], error: "Use a type from src/lib/content/kinds.ts that fits the kind of author." });
const videoList = z.array(
  z.strictObject({
    id: z.string(),
    title: z.string(),
    youtubeId: z.string().regex(/^[\w-]{11}$/).nullable(),
    topic,
    medium: z.enum(["audio", "video", "podcast"]).optional(),
    format: z.enum(["short", "long"]),
    seconds: z.int().positive().optional(),
    featured: z.boolean(),
    sample: z.boolean(),
    still: z.string().startsWith("/videos/").optional(),
    publishedAt: z.iso.date().optional(),
    description: z.string().optional(),
  }),
);
const policyMeta = z.strictObject({ title: z.string(), updatedAt: day, order: z.int() });

const fail = (file, error) => {
  console.error(`\nContent error in ${file}\n${error instanceof z.ZodError ? z.prettifyError(error) : error}\n`);
  process.exit(1);
};

const slugify = (s) => s.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}\p{M}]+/gu, "-").replace(/^-|-$/g, "");

function render(markdown) {
  const headings = [];
  let html = sanitizeHtml(marked.parse(markdown, { async: false }), {
    allowedTags: ["h2", "h3", "p", "a", "ul", "ol", "li", "strong", "em", "blockquote", "code", "pre", "br", "hr", "table", "thead", "tbody", "tr", "th", "td"],
    allowedAttributes: { a: ["href", "rel"] },
    allowedSchemes: ["https", "mailto"],
    transformTags: {
      a: (tagName, attribs) => ({ tagName, attribs: /^https:/.test(attribs.href ?? "") ? { ...attribs, rel: "noopener" } : attribs }),
    },
  });
  html = html.replace(/<h2>(.*?)<\/h2>/gs, (_, inner) => {
    const text = inner.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&");
    const id = slugify(text);
    headings.push({ id, text });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  html = html.replace(/<table>/g, '<div class="scroll" tabindex="0" role="region" aria-label="Table"><table>').replace(/<\/table>/g, "</table></div>");
  return { html, headings };
}

const plain = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

async function load(dir, schema, map) {
  const out = [];
  for (const file of (await readdir(path.join(root, dir))).filter((f) => f.endsWith(".md")).sort()) {
    const { data, content } = matter(await readFile(path.join(root, dir, file), "utf8"));
    const parsed = schema.safeParse(data);
    if (!parsed.success) fail(`${dir}/${file}`, parsed.error);
    out.push(map(file.replace(/\.md$/, ""), parsed.data, content));
  }
  return out;
}

const articles = (
  await load("content/articles", articleMeta, (slug, meta, body) => {
    const { html, headings } = render(body);
    const words = plain(html).split(" ").length;
    return { slug, ...meta, readingMinutes: Math.max(1, Math.round(words / 200)), ...{ html, headings } };
  })
)
  .filter((a) => !a.draft)
  .map(({ draft: _draft, ...a }) => a)
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

const policies = (await load("content/policies", policyMeta, (slug, meta, body) => ({ slug, ...meta, ...render(body) })))
  .sort((a, b) => a.order - b.order)
  .map(({ order: _order, ...p }) => p);

const videos = videoList.safeParse(JSON.parse(await readFile(path.join(root, "content/videos.json"), "utf8")));
if (!videos.success) fail("content/videos.json", videos.error);

const search = [
  ...articles.map((a) => ({
    href: `/${a.author.kind === "reader" ? "friend-circle" : "blogs"}/${a.slug}`,
    title: a.title,
    summary: a.summary,
    topic: a.topic,
    type: a.author.kind === "reader" ? "reader" : "article",
    text: `${a.title} ${a.summary} ${plain(a.html)}`.toLowerCase(),
  })),
  ...videos.data.map((v) => ({ href: "/audios-videos", title: v.title, summary: v.description ?? "", topic: v.topic, type: "video", text: `${v.title} ${v.description ?? ""}`.toLowerCase() })),
];

await mkdir(path.join(root, "src/generated"), { recursive: true });
await writeFile(path.join(root, "src/generated/content.json"), JSON.stringify({ articles, videos: videos.data, policies }, null, 1));
await writeFile(path.join(root, "src/generated/search.json"), JSON.stringify(search));
console.log(`Content: ${articles.length} articles, ${videos.data.length} videos, ${policies.length} policies`);
