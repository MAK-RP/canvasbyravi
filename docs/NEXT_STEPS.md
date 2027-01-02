# Next steps

## Build, in order

The front end comes first. Steps 1 and 2 are paused until the owners approve it. Hosting and the CMS wait until the owners ask for them.

1. Create the free Supabase project and its image storage. See `docs/BACKEND.md`.
2. Add encrypted backups, and finish testing two-step login for admins.
3. Put the site on a private test address.
4. Replace the sample articles with real ones, and add publishing dates to the videos.
5. Deliver contact messages: replace the placeholder in `src/app/forms/contact/route.ts` with the same checks as the other forms (`contactSchema`, spam check, rate limit), then email the message to Ravi from a server-only setting. Never show that address on the site.
6. Test all three forms from start to finish, with real emails.
7. Add Hindi: pages under `/hi`, translated menus, and `hreflang` links between the two versions.
8. Test on real phones and in Safari and Firefox.
9. Launch: set `NEXT_PUBLIC_SITE_URL`, set `NEXT_PUBLIC_SITE_INDEXABLE` to `true`, and submit the sitemap to Google Search Console.

## For the CMS, when it resumes

The site has fields that the CMS can't fill yet. Until then, CMS articles all count as "Articles & Analysis", and contributions as "Guest Contributions".

- Articles: type of writing or contribution, and format (written, audio or video)
- Videos: medium (audio, video or podcast), and audio files that aren't on YouTube
- Contribution form: type of contribution

## Needed from the owners

- A larger photo of Ravi, and a yes or no to the company logo on his shirt
- Approval of the design
- The first real articles, even as rough notes
- Free accounts for Vercel (hosting), Cloudflare (spam check) and Resend (email)
- Name and contact address of the grievance officer
- A lawyer's review of the six policies, and Ravi's check of the About page against ICAI's rules
- In GitHub settings: protect `main`, and turn on secret scanning
