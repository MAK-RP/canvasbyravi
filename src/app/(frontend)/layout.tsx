import type { Metadata, Viewport } from "next";
import { Anek_Latin, Martel } from "next/font/google";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { JsonLd } from "@/components/json-ld";
import { Motion } from "@/components/motion";
import { siteLd } from "@/lib/seo";
import { INDEXABLE, SITE, SITE_URL } from "@/lib/site";
import "@/styles/site.css";

const anek = Anek_Latin({ subsets: ["latin"], axes: ["wdth"], variable: "--font-anek", display: "swap" });
// Martel also covers Devanagari, ready for Hindi articles. Only pages that use it download it.
const martel = Martel({ subsets: ["latin", "devanagari"], weight: ["400", "700"], variable: "--font-martel", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE.name}: articles and videos by CA Ravi Pant`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  authors: [{ name: SITE.author, url: "/about" }],
  alternates: { canonical: "/", types: { "application/rss+xml": "/feed.xml" } },
  openGraph: { siteName: SITE.name, locale: "en_IN", type: "website", url: "/", images: [{ url: "/og/site", width: 1200, height: 630, alt: SITE.name }] },
  twitter: { card: "summary_large_image" },
  robots: INDEXABLE ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#ffffff", colorScheme: "light" };

export default function FrontendLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${anek.variable} ${martel.variable}`}>
      <body>
        <a className="skip" href="#content">
          Skip to content
        </a>
        <Header />
        <main id="content" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        <Motion />
        <JsonLd data={siteLd} />
      </body>
    </html>
  );
}
