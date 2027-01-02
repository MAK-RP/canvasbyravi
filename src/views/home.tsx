import Link from "next/link";
import type { CSSProperties } from "react";
import { ArticleCard, ReaderCard } from "@/components/cards";
import { Newsletter } from "@/components/forms";
import { GetInTouch } from "@/components/get-in-touch";
import { Ribbons } from "@/components/marquee";
import { ObjectPicture } from "@/components/object-picture";
import { Portrait } from "@/components/portrait";
import { Stage } from "@/components/three";
import { VideoReel } from "@/components/videos";
import type { ArticleSummary, Video } from "@/lib/content/types";
import { TOPICS } from "@/lib/content/topics";
import { articleHref, topicHref } from "@/lib/site";

const STORY =
  "I don't believe learning has to stay within one subject. Ideas that seem unrelated often explain each other. So this is a place to keep exploring, and to learn from one another.";

interface Props {
  articles: ArticleSummary[];
  readers: ArticleSummary[];
  videos: Video[];
}

export function HomeView({ articles, readers, videos }: Props) {
  const latest = [...articles.filter((a) => a.featured), ...articles.filter((a) => !a.featured)].slice(0, 5);
  // The last three words stay together, so that no line ends up with one short word.
  const all = STORY.split(" ");
  const words = [...all.slice(0, -3), all.slice(-3).join("\u00a0")];
  return (
    <>
      <Stage>
        <section className="hero" data-chapter data-topic="home">
          <div className="copy">
            <h1 className="triple">
              <span>Exploring ideas. </span>
              <span>Sharing experiences. </span>
              <span>Learning together.</span>
            </h1>
            <p>A space for sharing thoughts, ideas and experiences, and learning from one another.</p>
            <p className="who">
              <b>Ravi Pant:</b> Chartered Accountant, content creator, generalist and lifelong learner.
            </p>
            <p className="acts">
              <Link className="btn light" href="/blogs">
                Read the blogs
              </Link>
              <Link className="btn ghost" href="/audios-videos">
                Watch videos
              </Link>
            </p>
          </div>
          <Portrait />
        </section>

        {TOPICS.map((t, i) => {
          const newest = articles.find((a) => a.topic === t.slug);
          return (
            <section key={t.slug} className="chapter" data-chapter data-topic={t.slug}>
              <div className="copy" data-reveal>
                {i === 0 && <p className="explore">What I explore</p>}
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
              <ObjectPicture topic={t.slug} />
            </section>
          );
        })}
      </Stage>

      <Ribbons />

      <section className="band">
        <div className="head">
          <h2>Blogs</h2>
          <Link href="/blogs">All blogs</Link>
        </div>
        <div className="latest">
          {latest.map((a, i) => (
            <ArticleCard key={a.slug} article={a} size={i === 0 ? "lead" : "normal"} />
          ))}
        </div>
      </section>

      <section className="band night watch">
        <div className="head">
          <h2>Audios &amp; Videos</h2>
          <Link href="/audios-videos">See them all</Link>
        </div>
        <VideoReel videos={videos} />
      </section>

      <section className="band gold story" data-scene="middle">
        <h2>About me</h2>
        <p style={{ "--n": words.length } as CSSProperties}>
          {words.map((word, i) => (
            <span key={i} style={{ "--i": i } as CSSProperties}>
              {word}{" "}
            </span>
          ))}
        </p>
        <Link className="btn" href="/about">
          More about me
        </Link>
      </section>

      <section className="band">
        <div className="head">
          <h2>Friend Circle</h2>
          <Link href="/friend-circle">All contributions</Link>
        </div>
        <div className="letters">
          {readers.slice(0, 2).map((a) => (
            <ReaderCard key={a.slug} article={a} />
          ))}
          <div className="invite" data-reveal>
            <p>Wish to contribute? Share what you know.</p>
            <Link className="btn" href="/submit">
              Contribute
            </Link>
          </div>
        </div>
      </section>

      <GetInTouch />

      <section className="band news" data-topic="business-management">
        <div>
          <h2>Follow along</h2>
          <p>
            Get new blogs, videos and contributions by email, or with the <a href="/feed.xml">RSS feed</a>.
          </p>
        </div>
        <Newsletter />
      </section>
    </>
  );
}
