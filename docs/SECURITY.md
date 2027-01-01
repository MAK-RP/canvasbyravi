# Security and privacy

## In place

- **Content Security Policy** on public pages. Scripts, frames and requests are limited to this site, YouTube's privacy player and Cloudflare's spam check.
- Headers against framing, content sniffing, referrer leaks and unneeded browser features, plus HTTPS enforcement.
- Article HTML is cleaned against a short list of allowed tags before a page shows it.
- Both forms are checked in the browser and again on the server, and have a hidden field that catches simple bots.
- The YouTube player runs in a restricted frame, and nothing loads from YouTube until someone presses play.
- Article drafts stay in the visitor's own browser until they press send.
- Form limits, email confirmation, roles, account lockout and an activity log. See `docs/BACKEND.md`.
- GitHub checks run on every pull request with read-only permission, and their actions are pinned to exact commits. Dependabot proposes updates weekly.

## Known gaps

| Gap | Plan |
|---|---|
| The policy allows inline scripts, because Next.js puts them in static pages | Accepted for now. Removing it would mean building every page on each visit. Review before launch. |
| Two-step login for admins is written but not fully tested | Finish it before launch. See `docs/BACKEND.md` |
| The free database plan has no backups | Add an encrypted nightly copy before launch |
| `main` isn't protected, and secret scanning may be off | A repository admin turns these on in GitHub settings |
| Policies name no grievance officer, contact address or retention periods | The owners supply them, and a lawyer reviews |

## Report a problem

Don't open a public issue for a security problem. The owners will add a private contact address here before launch.
