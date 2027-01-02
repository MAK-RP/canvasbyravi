# Progress

Last updated: 1 January 2027

## Done

- **Front end:** every public page, on desktop and phone.
- **Design:** rebuilt as a 3D site, with seven 3D objects (six topics and Friend Circle), topic colours and scroll motion on every page.
- **Reading:** contents list, progress bar, share buttons, disclaimers on money topics, and several next things to read during and after each article.
- **Finding things:** topic pages, and search across articles and videos (Ctrl or Cmd + K).
- **Forms:** newsletter, article submission and contact, with clear error messages, live preview and a saved draft.
- **Search engine basics:** structured data, sitemap, RSS feed and share images.
- **About page:** written from Ravi's LinkedIn profile.
- **CMS:** at `/admin`, with articles, videos, images, reader submissions, roles and an activity log. See `docs/BACKEND.md`.
- **Pages read from the CMS.** Samples show until the first real article or video is published.
- **Policies:** six drafts.
- **Automatic checks:** set up for every pull request.

## Placeholders

| What | Now |
|---|---|
| Articles | 58 real ones by Ravi (see below). One Hindi sample and two by "Sample friend" are labelled as samples |
| Videos | 32 real videos, chosen from both channels. Publishing dates, and lengths of short videos, are missing, so search engines don't get video data yet. |
| Ravi's photo | The supplied 400 × 400 photo, which shows a company logo on the shirt. A larger one would look sharper. |
| Home page and About page text | Ravi's own words, lightly edited. The career and qualification lists come from his LinkedIn profile. |
| Forms | Newsletter and submissions work locally. Contact messages have no delivery yet. On the live site they say that they aren't open yet until email and the spam check are set up. |
| Policies | Drafts that still need contact details and a lawyer's review |
| Hindi | Articles can be marked as Hindi, but there are no Hindi pages or menus yet |

## Test results, 1 January 2027

- CMS tests, 2 January 2027: 21 passed on a local database, with the new topics.
- Publishing, editing and unpublishing an article in the CMS changed the pages, search, sitemap and feed straight away, on a local production build.
- Browser tests, 2 January 2027: 49 passed. One more is phone-only, so desktop skips it.
- They cover 16 pages in both sizes for accessibility (WCAG 2.2 AA automatic checks), script errors and sideways scrolling, plus links, search, forms and the 404 page.
- Lighthouse on a local copy on 1 January, before the light theme and the new sections, with its simulated phone: performance 96 on Home, 98 on an article, 98 on Watch and 100 on About. Accessibility was 100 on all four. Lighthouse ran without a graphics chip, so it measured the still pictures, not the moving 3D.
- Search engines are blocked on purpose until launch.
- Not tested yet: how smoothly the 3D runs on real phones and laptops, Safari, Firefox and the live host.

## Real articles (2 January 2027)

Fifty-eight of Ravi's own articles are in `content/articles`, without the sample label: fifteen on governance, twelve on fraud and information security, sixteen on finance, five on personal growth, seven on Mind, Life & Spirituality and three on yoga and fitness. LinkedIn posts on the same subject were combined. They keep Ravi's wording, apart from LinkedIn extras (hashtags, emojis, requests to follow or comment) and the career history in `board-governance-needs-a-wider-lens`, because Raj doesn't want work history or qualifications on the site. `how-a-cyber-threat-reached-paper-companies` is the exception. It is a shorter version of a LinkedIn post by Rajyavardhan Bhandari, credited at the end. It leaves out the names and gains of Indian shares on purpose, because Ravi isn't registered with SEBI and its education rules limit the use of price data less than 30 days old. Ravi's English samples were removed. The Hindi sample and the two Friend Circle samples stay until real ones replace them.
