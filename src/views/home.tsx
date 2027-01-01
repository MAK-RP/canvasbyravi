import Link from "next/link";
import type { CSSProperties } from "react";
import { Art } from "@/components/art";
import { ArticleCard, ReaderCard } from "@/components/cards";
import { Newsletter } from "@/components/forms";
import { HeroCanvas } from "@/components/hero-canvas";
import { Marquee } from "@/components/marquee";
import { VideoReel } from "@/components/videos";
import type { ArticleSummary, Video } from "@/lib/content/types";
import { TOPICS } from "@/lib/content/topics";
import { articleHref, topicHref } from "@/lib/site";

const STATEMENT =
  "Ravi has spent over twenty years reading balance sheets and following money that went missing. Along the way he kept meeting the same truth: most trouble starts small, and a clear explanation at the right time can stop it. This is where he writes those explanations down.";

interface Props {
  articles: ArticleSummary[];
  readers: ArticleSummary[];
  videos: Video[];
}

export function HomeView({ articles, readers, videos }: Props) {
  const featured = articles.filter((a) => a.featured);
  const latest = [...featured, ...articles.filter((a) => !a.featured)].slice(0, 4);
  const [lead, ...rest] = latest;
  const words = STATEMENT.split(" ");
  return (
    <>
      <section className="hero">
        <HeroCanvas />
        <div className="hero-copy">
          <h1>Ravi Pant writes about money, security and how to live.</h1>
          <p>Articles and videos from a chartered accountant and fraud examiner, in words anyone can follow.</p>
          <p className="acts">
            <Link className="btn" href="/articles">
              Read the articles
            </Link>
            <Link className="btn quiet" href="/watch">
              Watch videos
            </Link>
          </p>
        </div>
      </section>

      <Marquee />

      <section className="band">
        <div className="head">
          <h2>Latest writing</h2>
          <Link href="/articles">All articles</Link>
        </div>
        <div className="latest">
          {lead && <ArticleCard article={lead} size="lead" />}
          <div>
            {rest.map((a) => (
              <ArticleCard key={a.slug} article={a} size="row" />
            ))}
          </div>
        </div>
      </section>

      <section className="topics" aria-label="Topics">
        {TOPICS.map((t) => {
          const newest = articles.find((a) => a.topic === t.slug);
          return (
            <div key={t.slug} className="topic" data-topic={t.slug} data-scene="pinned">
              <div>
                <h2>
                  <Link href={topicHref(t.slug)}>{t.name}</Link>
                </h2>
                <p>{t.line}</p>
                {newest && (
                  <p className="newest">
                    Start with <Link href={articleHref(newest)}>{newest.title}</Link>
                  </p>
                )}
              </div>
              <Art topic={t.slug} />
            </div>
          );
        })}
      </section>

      <section className="band ink watch">
        <div className="head">
          <h2>Watch</h2>
          <Link href="/watch">All videos</Link>
        </div>
        <VideoReel videos={videos} />
      </section>

      <section className="band sun statement" data-scene="middle">
        <p style={{ "--n": words.length } as CSSProperties}>
          {words.map((word, i) => (
            <span key={i} style={{ "--i": i } as CSSProperties}>
              {word}{" "}
            </span>
          ))}
        </p>
        <Link href="/about">More about Ravi</Link>
      </section>

      <section className="band">
        <div className="head">
          <h2>Written by readers</h2>
          <Link href="/community">All reader articles</Link>
        </div>
        <div className="letters">
          {readers.slice(0, 2).map((a) => (
            <ReaderCard key={a.slug} article={a} />
          ))}
          <div className="invite" data-reveal>
            <p>Learned something the hard way? Write it down here.</p>
            <Link className="btn" href="/submit">
              Write an article
            </Link>
          </div>
        </div>
      </section>

      <section className="band red news">
        <div>
          <h2>New articles, by email</h2>
          <p>One email when something new is published. Nothing else.</p>
        </div>
        <Newsletter />
      </section>
    </>
  );
}
