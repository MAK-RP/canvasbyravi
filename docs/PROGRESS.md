# Progress

Last updated: 1 January 2027

## Done

- **Front end:** every public page, on desktop and phone.
- **Design:** topic colours, five illustrations, the paintable opening canvas and all scroll motion.
- **Reading:** contents list, progress bar, share buttons, related articles, disclaimers on money topics.
- **Finding things:** topic pages, and search across articles and videos (Ctrl or Cmd + K).
- **Forms:** newsletter and article submission, with clear error messages, live preview and a saved draft.
- **Search engine basics:** structured data, sitemap, RSS feed and share images.
- **About page:** written from Ravi's LinkedIn profile.
- **CMS:** at `/admin`, with articles, videos, images, reader submissions, roles and an activity log. See `docs/BACKEND.md`.
- **Pages read from the CMS.** Samples show until the first real article or video is published.
- **Policies:** six drafts.
- **Automatic checks:** set up for every pull request.

## Placeholders

| What | Now |
|---|---|
| Articles | 8 samples by "Ravi Pant" and 2 by "Sample reader", all labelled as samples |
| Videos | 16 real videos from both channels, chosen as a first suggestion. The owners decide the final list. Publishing dates, and lengths of short videos, are missing, so search engines don't get video data yet. |
| Ravi's photo | An illustration on the About page |
| Home page statement and About page text | Draft wording for Ravi to approve |
| Forms | They work locally. On the live site they say that they aren't open yet until email and the spam check are set up. |
| Policies | Drafts that still need contact details and a lawyer's review |
| Hindi | Articles can be marked as Hindi, but there are no Hindi pages or menus yet |

## Test results, 1 January 2027

- CMS tests: 19 passed on a local database.
- Publishing, editing and unpublishing an article in the CMS changed the pages, search, sitemap and feed straight away, on a local production build.
- Browser tests: 45 passed. One is phone-only, so desktop skips it.
- They cover 16 pages in both sizes for accessibility (WCAG 2.2 AA automatic checks), script errors and sideways scrolling, plus links, search, forms and the 404 page.
- Lighthouse on a local copy, with its simulated phone: performance 100 and accessibility 100 on the home page and an article. Main content appears in 0.9 seconds.
- Lighthouse SEO is 66 on purpose, because search engines are blocked until launch. That was the only SEO check that failed.
- Not tested yet: real phones, Safari, Firefox and the live host.
