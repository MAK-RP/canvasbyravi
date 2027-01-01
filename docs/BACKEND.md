# Backend

How the CMS, database, reader forms and hosting work. Read this before changing anything under
`src/collections`, `src/lib/server`, `src/app/forms` or `src/app/(payload)`.

## Status on 1 January 2027

| Part | State |
|---|---|
| CMS at `/admin` (articles, videos, authors, images, legal pages, people, activity log) | Built, tested on a local Postgres |
| Reader submissions and newsletter signup | Built and tested. Closed on the live site until email and the spam check are set up |
| Front end reading from the CMS | Joined, and tested on a local production build |
| Supabase | Free project `canvas-by-ravi` created in Mumbai. Empty: no tables, no image storage, not connected to the site |
| Vercel, Cloudflare, Resend | Left until the owners want to deploy. Vercel builds branches by itself, and its builds of this branch fail for an unknown reason |

**Paused on 1 January 2027.** The owners want the front end settled first.

Where the work stopped: two-step login (`src/lib/server/two-step.ts`, `src/cms/`) works in a browser on a local production build.
Tried there: creating the first account, turning it on, logging in with a code and with a recovery code, a used recovery code
and a missing code being refused, turning it off, and an admin turning it off for someone else. Still to do:

- Test a password reset by email from the link to the next login. Only the "forgot password" page was tried, and no email was sent.
- Start on the encrypted nightly backup, which has not been begun.
- Connect the Supabase project and create its tables and image storage.
- Before the first deployment, read Vercel's build log. The same build passes with Vercel's own tool on Node 22 and 26, so the cause is probably in the Vercel project's settings.

On the live site, a person's role counts only after they turn on two-step login. Until then they see their own account and what the public can see.
This also applies to `npm start` on your computer, but not to `npm run dev`.

## Technology

| Need | Choice | Why |
|---|---|---|
| CMS | Payload 3, inside the Next.js app | Drafts, versions, scheduling and roles without a second server |
| Database | Supabase Postgres, Mumbai region | Close to readers in India |
| Images | Supabase Storage through its S3 interface | Same account as the database, served from a CDN |
| Login | Payload's own | Supabase Auth is not used, so there is one list of people |
| Hosting | Vercel's free Hobby plan, functions in Mumbai (`bom1`) | Runs the CMS as it is. See decision 7 |
| Email | Resend | Official Payload adapter |
| Spam check | Cloudflare Turnstile | Free, no puzzles for most readers |
| Domain and DNS | Cloudflare, "DNS only" | See decision 4 |

## Decisions

1. **Tables live in a Postgres schema called `cms`, not `public`.** Supabase publishes `public` through
   its own web API. Do not add `cms` to Supabase's exposed schemas. Payload does not create the schema
   itself, so the first migration does.
2. **Each language is its own article.** Hindi and English versions have separate text, address and publish
   dates, joined by `translationOf`. An address is unique within one language.
3. **Topics are fixed in code** (`src/lib/content/topics.ts`), because each has its own artwork and colours.
4. **Cloudflare does not proxy the site.** Vercel advises against a second proxy in front of it, and the
   form limits need the visitor's real address. Vercel's own firewall covers the site.
5. **GraphQL is off.** Nothing uses it.
6. **The editor has no raw HTML.** Article HTML is built from the editor's document with text and links
   escaped, so pages can insert it directly.

7. **Only free plans, so hosting is on Vercel rather than Cloudflare.** On 1 January 2027 the CMS was built for Cloudflare
   and run in Cloudflare's own runtime. Processing per request averaged about 92 ms to sign in, 32 ms for the admin home
   and 58 ms to edit an article. Cloudflare's free plan allows 10 ms. Some admin requests also hung, for a reason that was
   not traced. Cloudflare would need its $5 plan, a different way to resize images, and that fault fixed.
   **Vercel's Hobby plan does not allow commercial use. Review the host before the site earns money or promotes paid services.**

## Limits of the free plans

| Service | Limit | What we do about it |
|---|---|---|
| Supabase | Pauses a project after a week without activity | `vercel.json` runs a daily timer that reads the database. Check after launch that this is enough |
| Supabase | No backups | **Open.** Needs an encrypted nightly copy before launch. The repository is public, so a plain copy must never be stored on GitHub |
| Supabase | 500 MB database, 1 GB of files, 5 GB of traffic a month | Enough to start. Images are shrunk on upload |
| Vercel | Timers run once a day | See scheduled publishing below |
| Resend | 100 emails a day, 3,000 a month | Enough for form emails, not for a large newsletter |

## Who can do what

| | Admin | Editor | Reviewer | Public |
|---|---|---|---|---|
| Articles, videos, authors, images | Everything | Everything | Read | Published articles and videos, all images |
| Reader submissions | Everything | Review | Review | No access |
| Newsletter list | Read, delete | No | No | No access |
| Legal pages | Everything | Read | Read | Published |
| People | Everything | Own account | Own account | No access |
| Activity log | Read | No | No | No access |

Planned admins: CA Ravi Pant and Raj. On the live site only the emails in `ADMIN_EMAILS` can create the
first account. Five wrong passwords lock an account for 15 minutes.

## Publishing rules

- Articles on markets, or marked as mentioning shares, cannot be published until an editor confirms that
  prices are at least 30 days old and that the article gives no advice. Scheduled publishing follows the same rule.
- Publishing, editing and unpublishing clear the page cache, so changes appear on the next visit.
- Scheduled publishing needs a timer that calls `GET /api/payload-jobs/run` with
  `Authorization: Bearer $CRON_SECRET`. `vercel.json` does this
  once a day, shortly after 6:00 AM India time, so a scheduled article goes live on the next morning's run. For exact times, add a free Supabase Cron job.

## Reader forms

Shapes are in `src/lib/forms.ts`. Both forms take JSON and answer with `FormResult`.

1. `POST /forms/submissions` or `/forms/newsletter` checks the input, the hidden field, the Turnstile token
   (`turnstileToken` in the body) and the limits, then emails a link.
2. The link opens a page with a Confirm button. Mail scanners open links, so opening alone confirms nothing.
3. A confirmed article waits for review. Approving it creates a **draft** article. An editor publishes the draft.
4. The reader is emailed when the decision is approve, request changes or reject.

Limits: 5 per hour from one address on the internet for each form, and 3 articles a day from one email.
IP addresses are stored only as keyed hashes. Anything unconfirmed after 7 days is deleted the next time a form is used.

## How pages get content

- `src/lib/content/index.ts` is the only content module that pages use. It reads the CMS through `src/lib/server/content.ts`.
- The files in `content/` fill the gaps. Sample articles and sample videos each show until the CMS has its first published one.
  A policy shows from its file until the CMS has a published one with the same address. A brand new policy address needs a new deploy.
- Without `DATABASE_URL`, everything comes from the files, so the front end runs without a database.
- If the database cannot be reached, the last good page stays up. Samples never replace real articles in that case.
- There must be no `src/app/layout.tsx`. The site's root layout is `src/app/(frontend)/layout.tsx`.
- Search reads `/search.json`, which is rebuilt whenever content changes.

## Working locally

Needs Node 22.23.5 or later and Postgres.

```sh
npm install
cp .env.example .env        # fill in PAYLOAD_SECRET and DATABASE_URL
npm run migrate
npm run dev                 # CMS at http://localhost:3000/admin
TEST_DATABASE_URL=postgresql://postgres@127.0.0.1:5432/canvas_test npm test
```

The tests wipe the `cms` schema of `TEST_DATABASE_URL`, and refuse any database that is not on your computer.

After changing a collection, run `npm run generate:types`, then `npm run migrate:create <name>`, and commit both.
After adding a Payload plugin or editor feature, also run `npm run generate:importmap`.

## Going live

1. **Supabase:** use the free `canvas-by-ravi` project in Mumbai. The older, empty `CanvasByRaviPant` project in Sydney is not used. Then create a **public** bucket called `media`. Copy the transaction pooler URL
   (port 6543) to `DATABASE_URL`, the session pooler URL (port 5432) to `DATABASE_MIGRATION_URL`, and the certificate to
   `DATABASE_CA_CERT`. Allow `PUT` from the site's address in the bucket's CORS settings, for large images.
2. **Vercel:** import the GitHub repository on the Hobby plan and add the variables in `.env.example`, including
   `NEXT_PUBLIC_SITE_URL`. Each deploy runs `vercel-build`,
   which updates the database first. Without `DATABASE_URL`, the site still deploys with its sample content and no CMS. Give preview deployments their own database, or they will update the live one.
3. **First account:** open `/admin` and register with an email from `ADMIN_EMAILS`.
4. **Cloudflare Turnstile and Resend:** add their keys. Resend needs a domain before it can email readers.

Keys go straight into Vercel. Never put them in chat, in an issue or in this repository.

## Next steps

1. Set up the Supabase project, then the Vercel project.
2. Set up encrypted nightly backups. **Do this before launch.**
3. Finish testing two-step login. **Do this before launch.** See where the work stopped, above.
4. Add an unsubscribe link before the first newsletter goes out. Nothing sends newsletters yet.
5. Add redirects for changed addresses, and a preview of drafts on the real pages.
6. Turn on secret scanning in the GitHub settings.

## Known issues

- `npm audit` lists five moderate findings in `drizzle-kit`, which Payload uses for database changes. They concern a
  development server this project does not run, and there is no fixed version that Payload supports yet.
- `happy-dom` is pinned in `overrides` to a version without its two known security holes. Remove the pin once Payload updates it.
- Payload marks custom Postgres schemas as experimental. The tests run every migration in one.
