# Next steps

## Build, in order

1. Merge the backend and front end branches, and point `src/lib/content/index.ts` at the CMS.
2. Keep the Content Security Policy from `next.config.ts` on public pages when merging.
3. Put the site on a private test address.
4. Replace the sample articles with real ones, and add publishing dates to the videos.
5. Test both forms from start to finish, with real emails.
6. Add Hindi: pages under `/hi`, translated menus, and `hreflang` links between the two versions.
7. Test on real phones and in Safari and Firefox.
8. Launch: set `NEXT_PUBLIC_SITE_URL`, set `NEXT_PUBLIC_SITE_INDEXABLE` to `true`, and submit the sitemap to Google Search Console.

## Needed from the owners

- A yes, or changes, to the suggested YouTube videos in `content/videos.json`
- Photos of Ravi
- Approval of the design, the home page statement and the About page
- The first real articles, even as rough notes
- Free accounts for Cloudflare and email sending, and Vercel if it is needed
- Name and contact address of the grievance officer
- A lawyer's review of the six policies, and Ravi's check of the About page against ICAI's rules
- In GitHub settings: protect `main`, and turn on secret scanning
