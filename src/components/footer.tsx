import type { CSSProperties } from "react";
import Link from "next/link";
import { NAV, SITE } from "@/lib/site";

const POLICIES = [
  ["/privacy", "Privacy"],
  ["/terms", "Terms"],
  ["/disclaimer", "Disclaimer"],
  ["/cookies", "Cookies"],
  ["/contributors", "Contributor guidelines"],
  ["/grievance", "Copyright and complaints"],
] as const;

const FOLLOW = [
  [SITE.youtube, "YouTube - Ravi Pant (@caRaviPant)"],
  [SITE.youtubeSpiritual, "YouTube - TASTE (@growwithTASTE)"],
  [SITE.instagram, "Instagram - Ravi Pant (@caravipant)"],
  [SITE.instagramTaste, "Instagram - TASTE (@growwithtaste)"],
  [SITE.linkedin, "LinkedIn"],
] as const;

export function Footer() {
  return (
    <footer className="foot" data-scene="end">
      <div className="cols">
        <div>
          <b>{SITE.name}</b>
          <p>For education only. Not investment, tax or legal advice.</p>
        </div>
        <nav aria-label="Explore">
          <b>Explore</b>
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} prefetch={false}>
              {n.label}
            </Link>
          ))}
          <Link href="/about" prefetch={false}>
            About
          </Link>
          <Link href="/submit" prefetch={false}>
            Contribute
          </Link>
        </nav>
        <nav aria-label="Policies">
          <b>Policies</b>
          {POLICIES.map(([href, label]) => (
            <Link key={href} href={href} prefetch={false}>
              {label}
            </Link>
          ))}
        </nav>
        <nav aria-label="Follow">
          <b>Follow</b>
          {FOLLOW.map(([href, label]) => (
            <a key={href} href={href} rel="me noopener">
              {label}
            </a>
          ))}
          <a href="/feed.xml">RSS feed</a>
        </nav>
      </div>
      <p className="giant" aria-hidden="true">
        {[...SITE.name].map((letter, i) => (
          <span key={i} style={{ "--i": i } as CSSProperties}>
            {letter === " " ? "\u00a0" : letter}
          </span>
        ))}
      </p>
    </footer>
  );
}
