# Canvas by Ravi

The blog and video website of CA Ravi Pant, covering finance, share markets, information security, spirituality and life lessons. Readers can send in their own articles, which are published only after an admin approves them.

**Status:** the front end and CMS are built and work together locally. The site is not hosted yet, and shows sample articles and videos. See [docs/PROGRESS.md](docs/PROGRESS.md).

## Read these first

| File | What it tells you |
|---|---|
| [docs/PLAN.md](docs/PLAN.md) | What we're building, for whom, and the decisions made so far |
| [docs/PROGRESS.md](docs/PROGRESS.md) | What is done, what is a placeholder, and the test results |
| [docs/NEXT_STEPS.md](docs/NEXT_STEPS.md) | What to do next, in order, and who it's waiting on |
| [docs/FRONTEND.md](docs/FRONTEND.md) | How the pages, design, motion and content fit together |
| [docs/SECURITY.md](docs/SECURITY.md) | Security and privacy measures, and the known gaps |
| [AGENTS.md](AGENTS.md) | Short rules for an AI assistant working in this repository |
| [docs/BACKEND.md](docs/BACKEND.md) | The CMS, database, reader forms, hosting and free plan limits |

## Run it

You need Node.js 22 or newer.

```sh
npm install
npm run dev        # http://localhost:3000, with sample content and no CMS
```

| Command | What it does |
|---|---|
| `npm run content` | Checks the files in `content/` and prepares them for the site |
| `npm run typecheck` / `npm run lint` | Finds code mistakes |
| `npm run build` then `npm run test:e2e` | Builds the site and tests every page on desktop and phone sizes |
| `npm run preview:single` | Writes the whole site to one file, `dist/preview/index.html`, for design reviews |

To test with a browser that is already installed, set `CHROME_PATH` to its location.

## Settings

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | The public address, such as `https://example.com`. Used in links, sitemap and share images. |
| `NEXT_PUBLIC_SITE_INDEXABLE` | Search engines are kept out until this is `true`. Set it only at launch. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Shows the Cloudflare spam check on both forms. |

## Working rules

- Changes reach `main` through pull requests.
- Never commit passwords, API keys or `.env` files.
- Reader submissions are never published automatically.
