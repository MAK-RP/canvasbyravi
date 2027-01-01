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
  [SITE.youtube, "YouTube"],
  [SITE.youtubeSpiritual, "YouTube, spiritual"],
  [SITE.instagram, "Instagram"],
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
          <Link href="/submit" prefetch={false}>
            Write an article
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
      <svg className="sunset" viewBox="0 0 1200 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
        <g className="disc">
          <circle cx="600" cy="250" r="230" fill="#00756f" />
          <circle cx="600" cy="250" r="184" fill="#2f3fb0" />
          <circle cx="600" cy="250" r="138" fill="#c9157a" />
          <circle cx="600" cy="250" r="92" fill="#ffb000" />
        </g>
        <path d="M-400 214c180-26 330 18 520-4s300-24 480-2 320 20 500 0 300-20 500 6v60h-2000z" fill="#120b22" />
        <path className="glint" d="M520 232h160M556 246h88" stroke="#ffb000" strokeWidth="5" strokeLinecap="round" />
      </svg>
    </footer>
  );
}
