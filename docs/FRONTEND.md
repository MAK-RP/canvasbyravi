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
src/three/                The 3D objects and scenes
public/objects/           Still pictures of the 3D objects, 360 to 1440 pixels wide
public/videos/            Video pictures in two sizes, made by `npm run stills`
src/lib/content/          The content contract: types, topics and read functions
src/lib/forms.ts          Form rules, used by both the browser and the server
src/styles/site.css       All styles, with the colours and fonts at the top
e2e/                      Browser tests
```

## Pages

| Address | Page |
|---|---|
| `/` | Opening scene, six topics, blogs, videos, About me, Friend Circle, Get in touch, newsletter |
| `/blogs`, `/blogs/<slug>` | Writing by Ravi and the team, by type of writing |
| `/domains/<topic>` | Everything on one topic |
| `/audios-videos` | Audio, video and podcasts |
| `/friend-circle`, `/friend-circle/<slug>` | Contributions by other people, by type of contribution |
| `/submit` | Article form with live preview and saved draft |
| `/about`, `/search` | About Ravi, and search |
| `/privacy` `/terms` `/disclaimer` `/cookies` `/contributors` `/grievance` | Policies |
| `/feed.xml` `/sitemap.xml` `/robots.txt` | For feed readers and search engines |

## How content reaches a page

`content/*.md` → `npm run content` → `src/generated/content.json` → `src/lib/content/index.ts` → page → view

That is the path for samples. Anything published in the CMS comes in at `src/lib/content/index.ts` instead and takes over. See `docs/BACKEND.md`.

### Add an article by hand

Create `content/articles/my-article.md`. The file name becomes its address.

```md
---
title: "My article"
summary: "Between 40 and 160 characters. Search results show this."
topic: finance-investing
type: articles-analysis
author:
  name: "Ravi Pant"
  kind: ravi
publishedAt: 2027-01-15
---

Write here. Start each section with ## so that it appears in the contents list.
```

Optional: `featured: true`, `draft: true`, `updatedAt`, `locale: hi`, and `sample: true` for placeholders. A mistake stops the build and names the file.

### Add a video

Add an entry to `content/videos.json`. `youtubeId` is the 11 characters after `v=` or `/shorts/`. Set `sample` to `false`. Fill in `publishedAt` when you can, because search engines need it. `seconds` is optional. `still` is the picture shown before someone presses play, saved in `public/videos`.

## 3D

| File | What it does |
|---|---|
| `src/three/speed.ts` | Sets how sharp the 3D is drawn (at least 1.5 dots per screen dot, at most 2) and lowers it on slow devices. |
| `src/three/objects.ts` | Builds the six topic objects and the Friend Circle one in code. There are no model files to download. |
| `src/three/studio.ts` | Renderer, lights, reflections and camera, shared by every scene |
| `src/three/orbit.ts` | The big scene on Home and About |
| `src/three/single.ts` | One object that turns and can be dragged, at the top of article and topic pages |
| `src/three/speed.ts` | Lowers the resolution, then stops the 3D, when frames are slow |
| `src/components/three.tsx` | Decides whether to start 3D, and downloads it once the page is readable |

Every 3D object has still pictures in `public/objects`. They show first, and they stay for visitors who prefer less motion, are saving data, or have no graphics chip. After changing an object, run `npm run objects` to redraw them and the share image pictures in `src/lib/share`.

Because of that check, headless browsers without a graphics chip show the still pictures. To photograph the 3D version there, override what WebGL reports as the renderer name.

## Motion

Most of it is CSS 3D, driven by attributes that `src/components/motion.tsx` looks for.

- `data-reveal` makes an element swing up into place once.
- `data-scene` gives an element the CSS value `--p`, from 0 to 1, as it moves up the screen.
- `data-tilt` leans an element towards the pointer.
- `data-run` speeds a marquee up with scrolling.

With reduced motion, everything is visible and still.

## Keeping readers reading

- `next-up.tsx`: a small bar with the time left and the next article. It appears about a third of the way in, can be closed, and leaves at the end.
- In the article, before the third section: one article on another topic and one video. Articles with fewer than three sections skip this.
- After the article: one large "Read this next", two more articles and a second video.
- `topic-dock.tsx`: every topic, at the end of article, topic and Watch pages.

## Search and filters

`src/components/library.tsx` holds the search box and filters for all three sections. The lists of types, formats and languages are the owners' own, in `src/lib/content/kinds.ts`. Hindi articles show in the lists and have their own pages. Menus and headings are in English only.

"Get in touch" is a contact form (`ContactForm` in `src/components/forms.tsx`). The owners decided that Ravi's email address is never shown on the site. `POST /forms/contact` always answers `not_open` until the backend work adds delivery, so the form says that nothing was sent and points to LinkedIn.

## Search engines

Each page has its own title, description, canonical address and share image. Articles, videos, breadcrumbs and Ravi's profile also carry structured data, from `src/lib/seo.ts`. Sample articles are left out of the sitemap.
