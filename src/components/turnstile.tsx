"use client";

import Script from "next/script";

const KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
/** Cloudflare adds a hidden field with this name to the form. */
export const TOKEN = "cf-turnstile-response";

/** Spam check. Shown only once a Cloudflare key is set. */
export function Turnstile() {
  if (!KEY) return null;
  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="lazyOnload" />
      <div className="cf-turnstile" data-sitekey={KEY} data-theme="light" data-size="flexible" />
    </>
  );
}
