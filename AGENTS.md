# Rules for AI assistants

1. Read `docs/PROGRESS.md` and `docs/NEXT_STEPS.md` before you start. Update both when you finish.
2. Pages read content only through `src/lib/content/index.ts`. Never import `src/generated` or the CMS from a page.
3. `src/views` holds what a page looks like. `src/app/(frontend)` holds its address, data and search engine details.
4. There is no `src/app/layout.tsx`, on purpose. The CMS brings its own root layout.
5. Facts about Ravi come from his own LinkedIn profile or from the owners. Never invent credentials, results or quotes. He is a qualified chartered accountant who is **not currently in practice**, and he is **not registered with SEBI**.
6. Never publish share tips, price targets or live prices. Market data in articles must be at least 30 days old.
7. Every page must work from a 320 pixel phone to a 1920 pixel monitor. Most readers will be on phones. `npm run test:e2e` checks it.
8. Keep personal contact details and secrets out of the repository.
9. Motion must stop under `prefers-reduced-motion`, and every page must read correctly without it. "Canvas" is only the name: no paint or canvas theme. Backgrounds are always light: no black or dark sections.
10. Before a commit, run `npm run typecheck`, `npm run lint`, `npm run build` and `npm run test:e2e`.
11. Use small commits named `feat:`, `fix:`, `docs:`, `chore:` or `test:`. Don't push straight to `main`.
