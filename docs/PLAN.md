# Plan

## Goal

A public website where Ravi Pant publishes articles and selected videos, and where readers can contribute. It should be lively and easy to use, load quickly, rank well in search, and protect people's data. It's a real product, not a demo.

## Who uses it

| Person | What they do |
|---|---|
| Visitor | Reads, watches, searches, subscribes |
| Contributor | Sends an article and waits for a decision |
| Admins | Write, edit, approve and publish |

## Design idea

The home page opens as a blank canvas. A sun rises on it in brush strokes, and visitors can paint over it. Each topic has its own colour and illustration, used everywhere that topic appears. The same sun sets in the footer. Home is lively, and article pages are calm.

| Topic | Colour |
|---|---|
| Finance | Teal `#00756f` |
| Markets | Indigo `#2f3fb0` |
| Information security | Pink `#c9157a` |
| Spirituality | Marigold `#ffb000` |
| Life lessons | Red `#d7301f` |

## Technology

| Need | Choice |
|---|---|
| Website | Next.js 16 and TypeScript |
| Hosting | Cloudflare, if its free plan can run the CMS. Otherwise Vercel's free plan. The backend work is testing this. |
| CMS | Payload, inside the same app at `/admin` |
| Database and images | Supabase |
| Domain, firewall, spam checks | Cloudflare |
| Motion | Hand-written CSS, SVG and canvas |

## Decisions

| Decision | Reason |
|---|---|
| No GSAP or Lenis, which the first plan named | The effects we need work without them. Visitors download less, and scrolling stays native. |
| Illustrations instead of stock photos | They load instantly, match the brand and need no licences. Real photos can replace them per article. |
| No live stock ticker | SEBI requires educators to use prices at least 30 days old. |
| No cookie banner | The site sets no tracking cookies. YouTube loads only after a visitor presses play. |
| Search engines blocked until launch | Sample articles must never appear in search under Ravi's name. |
| English first, then Hindi | The owners want both. Articles already carry a language, and the fonts include Hindi letters. |

## Confirmed by the owners

- The public name is Canvas by Ravi. They own a domain, which will be chosen later.
- Ravi is a qualified chartered accountant who isn't currently in practice. He isn't registered with SEBI.
- Nothing may cost money for now, so only free plans are used.
- The site may earn money or promote services much later. Vercel's free plan doesn't allow commercial use, so hosting must be reviewed before then.
- There are two admins, one of them Ravi.
- Channels: [main](https://www.youtube.com/@caRaviPant) and [spiritual](https://www.youtube.com/@growwithTASTE).

## Build order

1. Front end
2. CMS, database and publishing
3. Real content, videos and photos
4. Email, reader submissions and approvals, tested end to end
5. Hindi pages
6. Legal review, security testing and launch
