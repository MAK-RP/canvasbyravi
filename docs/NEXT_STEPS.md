# Next steps

## Build, in order

The front end comes first. Steps 1 and 2 are paused until the owners approve it. Hosting and the CMS wait until the owners ask for them.

1. Create the free Supabase project and its image storage. See `docs/BACKEND.md`.
2. Add encrypted backups, and finish testing two-step login for admins.
3. Put the site on a private test address.
4. Replace the sample articles with real ones, and add publishing dates to the videos.
5. Test both forms from start to finish, with real emails.
6. Add Hindi: pages under `/hi`, translated menus, and `hreflang` links between the two versions.
7. Test on real phones and in Safari and Firefox.
8. Launch: set `NEXT_PUBLIC_SITE_URL`, set `NEXT_PUBLIC_SITE_INDEXABLE` to `true`, and submit the sitemap to Google Search Console.

## Needed from the owners

- A larger photo of Ravi, and a yes or no to the company logo on his shirt
- Approval of the design, the home page statement and the About page
- The first real articles, even as rough notes
- Free accounts for Vercel (hosting), Cloudflare (spam check) and Resend (email)
- Name and contact address of the grievance officer
- A lawyer's review of the six policies, and Ravi's check of the About page against ICAI's rules
- In GitHub settings: protect `main`, and turn on secret scanning
