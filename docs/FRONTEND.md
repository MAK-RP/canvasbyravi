# How the front end works

## Where things are

```
content/                  Articles, policies and the video list
scripts/build-content.mjs Checks content and writes src/generated (not committed)
scripts/preview/          Builds the one-file design preview
src/app/(frontend)/       One folder per page: address, data, search engine details
src/app/forms/            Endpoints that the two public forms send to
src/app/og/               Draws the picture shown when a page is shared
src/views/                What each page looks like
src/components/           Shared pieces
src/lib/content/          The content contract: types, topics and read functions
src/lib/forms.ts          Form rules, used by both the browser and the server
src/styles/site.css       All styles, with the colours and fonts at the top
e2e/                      Browser tests
```

## Pages

| Address | Page |
|---|---|
| `/` | Opening canvas, latest articles, topics, videos, Ravi, readers, newsletter |
| `/articles`, `/articles/<slug>` | Articles by Ravi and the team |
| `/topics/<topic>` | Everything on one topic |
| `/watch` | Videos, by length |
| `/community`, `/community/<slug>` | Articles by readers |
| `/submit` | Article form with live preview and saved draft |
| `/about`, `/search` | About Ravi, and search |
| `/privacy` `/terms` `/disclaimer` `/cookies` `/contributors` `/grievance` | Policies |
| `/feed.xml` `/sitemap.xml` `/robots.txt` | For feed readers and search engines |

## How content reaches a page

`content/*.md` → `npm run content` → `src/generated/content.json` → `src/lib/content/index.ts` → page → view

The step in the middle is the only one that changes when the CMS takes over. Its functions are already `async`, and the types are in `src/lib/content/types.ts`.

### Add an article by hand

Create `content/articles/my-article.md`. The file name becomes its address.

```md
---
title: "My article"
summary: "Between 40 and 160 characters. Search results show this."
topic: finance
author:
  name: "Ravi Pant"
  kind: ravi
publishedAt: 2027-01-15
---

Write here. Start each section with ## so that it appears in the contents list.
```

Optional: `featured: true`, `draft: true`, `updatedAt`, `locale: hi`, and `sample: true` for placeholders. A mistake stops the build and names the file.

### Add a video

Add an entry to `content/videos.json`. `youtubeId` is the 11 characters after `v=` or `/shorts/`. Set `sample` to `false`. Fill in `publishedAt` when you can, because search engines need it. `seconds` is optional.

## Motion

Everything is in `src/components/motion.tsx`, apart from the opening canvas.

- `data-reveal` makes an element rise into place once.
- `data-scene` gives an element the CSS value `--p`, from 0 to 1, as it moves up the screen. The topic pictures, the statement and the footer sun are all drawn from `--p`. Use `pinned` for the stacked topic sheets, `middle` for a normal section, and `end` for the footer.

With reduced motion, `--p` stays at its default of 1, so every picture is complete.

## Search engines

Each page has its own title, description, canonical address and share image. Articles, videos, breadcrumbs and Ravi's profile also carry structured data, from `src/lib/seo.ts`. Sample articles are left out of the sitemap.
