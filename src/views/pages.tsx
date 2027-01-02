import Link from "next/link";
import { Contents, Share } from "@/components/article-tools";
import { ArticleCard } from "@/components/cards";
import { GetInTouch } from "@/components/get-in-touch";
import { BlogLibrary, FriendLibrary, MediaLibrary, TopicLibrary } from "@/components/library";
import { NextUp } from "@/components/next-up";
import { ObjectPicture } from "@/components/object-picture";
import { Portrait } from "@/components/portrait";
import { Spinner, Stage } from "@/components/three";
import { SubmitForm } from "@/components/forms";
import { SearchBox } from "@/components/search-box";
import { TopicDock } from "@/components/topic-dock";
import { ScreenWall, VideoPick, VideoReel } from "@/components/videos";
import type { Article, ArticleSummary, Policy, Topic, Video } from "@/lib/content/types";
import { CONTRIBUTION_TYPES } from "@/lib/content/kinds";
import { getTopic, TOPICS } from "@/lib/content/topics";
import { articleHref, asset, formatDate, SITE, SITE_URL, topicHref } from "@/lib/site";

export function ArticlesView({ articles }: { articles: ArticleSummary[] }) {
  return (
    <>
      <header className="band head-3d" data-topic="finance-investing">
        <div>
          <h1>Blogs</h1>
          <p>Ideas, knowledge, observations and reflections.</p>
          <p>More than conventional articles: this is also the place for our learning, independent studies and future research.</p>
        </div>
        <div className="float-row" aria-hidden="true">
          {TOPICS.map((t) => (
            <ObjectPicture key={t.slug} topic={t.slug} eager />
          ))}
        </div>
      </header>
      <section className="band">
        <BlogLibrary articles={articles} />
      </section>
    </>
  );
}

export function TopicView({ topic, articles, videos }: { topic: Topic; articles: ArticleSummary[]; videos: Video[] }) {
  return (
    <>
      <header className="band head-3d" data-topic={topic.slug}>
        <div>
          <h1>{topic.name}</h1>
          <p>{topic.line}</p>
        </div>
        <Spinner topic={topic.slug} priority />
      </header>
      <section className="band">
        <TopicLibrary articles={articles} />
      </section>
      {videos.length > 0 && (
        <section className="band night watch">
          <div className="head">
            <h2>Audios &amp; Videos</h2>
            <Link href="/audios-videos">See them all</Link>
          </div>
          <VideoReel videos={videos} />
        </section>
      )}
      <TopicDock current={topic.slug} title="More topics" />
    </>
  );
}

const CAUTION: Partial<Record<Topic["slug"], string>> = {
  "finance-investing":
    "This article is general education, not tax, accounting or investment advice, and not a recommendation to buy, sell or hold anything. Ravi isn't registered with SEBI as an adviser or analyst. Speak to a qualified professional about your own situation.",
};

/** Cuts an article in two just before its nth heading. Headings are always at the top level of the HTML. */
function splitAtHeading(html: string, n: number): [string, string?] {
  let at = -1;
  for (let i = 0; i < n; i++) at = html.indexOf("<h2", at + 1);
  return at > 0 ? [html.slice(0, at), html.slice(at)] : [html];
}

export function ArticleView({ article, related, videos }: { article: Article; related: ArticleSummary[]; videos: Video[] }) {
  const topic = getTopic(article.topic);
  const reader = article.author.kind === "reader";
  const caution = CAUTION[article.topic];
  const [first, second, ...others] = related;
  const [video, lastVideo] = [...videos].sort((a, b) => Number(b.topic === article.topic) - Number(a.topic === article.topic));
  // A pause after the second section, if there are enough of them.
  const [opening, rest] = splitAtHeading(article.html, 3);
  return (
    <>
      <article>
        {first && <NextUp next={first} minutes={article.readingMinutes} />}
        <header className="band head-3d article-head" data-topic={article.topic}>
          <div>
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link href={reader ? "/friend-circle" : "/blogs"}>{reader ? "Friend Circle" : "Blogs"}</Link>
              <Link href={topicHref(topic.slug)}>{topic.name}</Link>
            </nav>
            <h1 lang={article.locale}>{article.title}</h1>
            <p className="dek" lang={article.locale}>
              {article.summary}
            </p>
            <p className="meta">
              <span>By {article.author.name}</span>
              <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
              <span>{article.readingMinutes} min read</span>
            </p>
          </div>
          <Spinner topic={article.topic} priority />
        </header>
        <div className="band reading">
          {article.headings.length > 1 && <Contents headings={article.headings} />}
          <div className="main">
            {article.sample && <p className="notice">Sample article. It shows the design and will be replaced with {reader ? "a friend's" : "Ravi's own"} writing.</p>}
            {article.updatedAt && <p className="notice">Updated on {formatDate(article.updatedAt)}.</p>}
            {/* Sanitised in scripts/build-content.mjs, or by the CMS. */}
            <div className="prose" lang={article.locale} dangerouslySetInnerHTML={{ __html: opening }} />
            {rest && (
              <>
                <aside className="pause" aria-label="More to explore">
                  {second && (
                    <Link className="pause-card" href={articleHref(second)} data-topic={second.topic} data-tilt>
                      <ObjectPicture topic={second.topic} angle={1} />
                      <span>Change the subject</span>
                      <b>{second.title}</b>
                    </Link>
                  )}
                  {video && <VideoPick video={video} />}
                </aside>
                <div className="prose" lang={article.locale} dangerouslySetInnerHTML={{ __html: rest }} />
              </>
            )}
            {caution && (
              <p className="notice">
                {caution} <Link href="/disclaimer">Full disclaimer</Link>
              </p>
            )}
            <Share title={article.title} url={`${SITE_URL}${articleHref(article)}`} />
            <div className="writer-box">
              {article.author.kind === "ravi" && (
                // eslint-disable-next-line @next/next/no-img-element -- a small file
                <img src={asset("/images/ravi.webp")} alt="" width={96} height={96} loading="lazy" />
              )}
              <b>{article.author.name}</b>
              {reader ? (
                <p>
                  {article.author.bio ?? "A friend of Canvas by Ravi."} <Link href="/submit">Contribute too</Link>
                </p>
              ) : (
                <p>
                  Chartered accountant, certified fraud examiner and ISO 27001 lead auditor. <Link href="/about">More about Ravi</Link>
                </p>
              )}
            </div>
          </div>
        </div>
      </article>
      <section className="band night">
        <div className="head">
          <h2>What next?</h2>
          <Link href="/blogs">All blogs</Link>
        </div>
        {first && (
          <Link className="door" href={articleHref(first)} data-topic={first.topic} data-tilt data-reveal>
            <span>Read this next</span>
            <b>{first.title}</b>
            <span>{first.summary}</span>
            <ObjectPicture topic={first.topic} />
          </Link>
        )}
        <div className="grid">
          {(rest ? others : related.slice(1, 3)).map((a) => <ArticleCard key={a.slug} article={a} />)}
          {lastVideo && <VideoPick video={lastVideo} />}
        </div>
      </section>
      <TopicDock current={article.topic} />
    </>
  );
}

export function WatchView({ videos }: { videos: Video[] }) {
  return (
    <>
      <header className="band head-3d watch-head" data-topic="philosophy-spirituality">
        <div>
          <h1>Audios &amp; Videos</h1>
          <p>Explore, watch and listen.</p>
          <p>
            From my two YouTube channels, <a href={SITE.youtube}>Finance</a> and <a href={SITE.youtubeSpiritual}>TASTE</a>. Podcasts and recordings made for this site will join them.
          </p>
        </div>
        <ScreenWall videos={videos} />
      </header>
      <section className="band night watch">
        <MediaLibrary videos={videos} />
      </section>
      <TopicDock title="Rather read?" />
    </>
  );
}

const STEPS = [
  ["You send it", "Write in the form, or paste a finished draft."],
  ["You confirm your email", "This keeps out spam. Your address is never shown."],
  ["An editor reads it", "They approve it, suggest changes, or decline with a reason."],
  ["It goes live with your name", "You can ask us to change or remove it later."],
] as const;

export function FriendCircleView({ articles }: { articles: ArticleSummary[] }) {
  return (
    <>
      <header className="band head-3d" data-topic="learning-personal-growth">
        <div>
          <h1>Friend Circle</h1>
          <p>A space for sharing knowledge, experiences and perspectives, and learning from one another.</p>
          <p className="acts">
            <Link className="btn light" href="/submit">
              Contribute
            </Link>
          </p>
        </div>
        <Spinner topic="learning-personal-growth" priority />
      </header>
      <section className="band">
        <FriendLibrary articles={articles} />
        {articles.some((a) => a.sample) && <p className="small">These are samples, until the first contributions arrive.</p>}
      </section>
      <section className="band night tell">
        <h2>Wish to contribute?</h2>
        <div className="prose">
          <p>We welcome thoughts, experiences, knowledge, different perspectives and opportunities to collaborate.</p>
          <p>Friend Circle is a curated space, not an open social network. An editor reads every contribution before it&apos;s published.</p>
          <ul>
            {CONTRIBUTION_TYPES.map((c) => (
              <li key={c.slug}>{c.name}</li>
            ))}
          </ul>
        </div>
      </section>
      <section className="band gold">
        <h2>What happens to your contribution</h2>
        <ol className="steps">
          {STEPS.map(([title, text]) => (
            <li key={title} data-reveal>
              <div data-tilt>
                <b>{title}</b>
                {text}
              </div>
            </li>
          ))}
        </ol>
      </section>
      <GetInTouch />
    </>
  );
}

export function SubmitView() {
  return (
    <>
      <header className="band title">
        <h1>Contribute to Friend Circle</h1>
        <p>
          Tell it the way you&apos;d tell a friend. Read the <Link href="/contributors">contributor guidelines</Link> if you&apos;d like to know what we look for.
        </p>
      </header>
      <section className="band tight">
        <SubmitForm />
      </section>
    </>
  );
}

/** From Ravi's own LinkedIn profile. Ask him before changing any of it. */
const CREDENTIALS = [
  ["Chartered Accountant", "Institute of Chartered Accountants of India. Not currently in practice."],
  ["Certified Fraud Examiner", "Forensic accounting and fraud investigation."],
  ["ISO/IEC 27001:2022 Lead Auditor", "Audits of information security management."],
  ["DISA, ICAI", "Information systems audit."],
  ["Independent Directors Databank", "Listed with the Indian Institute of Corporate Affairs."],
  ["Yoga Siromani", "Certified in yoga."],
] as const;

const PATH = [
  ["2010 to 2022", "Chief Operating Officer, SPICS, Dehradun", "I led audits, due diligence, forensic accounting and fraud investigations, mostly for banks and insurers."],
  ["2022 to now", "Chief Financial Officer, TehriHills Consulting", "I look after finance, and the information security, risk and compliance work that protects it."],
] as const;

export function AboutView() {
  return (
    <>
      <Stage className="about-stage">
        <header className="hero" data-chapter data-topic="home">
          <div className="copy">
            <h1>Ravi Pant</h1>
            <p>Chartered Accountant, content creator, generalist and lifelong learner.</p>
            <p className="acts">
              <a className="btn light" href={SITE.youtube} rel="me noopener">
                YouTube channel
              </a>
              <a className="btn ghost" href={SITE.linkedin} rel="me noopener">
                LinkedIn
              </a>
            </p>
          </div>
          <Portrait />
        </header>
      </Stage>
      <section className="band tell">
        <h2>About me</h2>
        <div className="prose">
          <p>I&apos;m a Chartered Accountant by profession, a content creator by interest, a generalist by choice and a lifelong learner.</p>
          <p>
            Over the last 22 years, my work has taken me across finance, business, corporate governance, risk management, information security, forensic accounting and fraud
            investigation.
          </p>
          <p>
            Beyond work, I enjoy exploring philosophy, spirituality, yoga, human behaviour and different perspectives on life. I don&apos;t believe learning has to stay within one
            discipline. Areas of knowledge that seem unrelated often complement one another.
          </p>
        </div>
      </section>
      <section className="band gold tell">
        <div>
          <h2>About Canvas by Ravi</h2>
          <div className="float-row" aria-hidden="true">
            {TOPICS.map((t) => (
              <ObjectPicture key={t.slug} topic={t.slug} />
            ))}
          </div>
        </div>
        <div className="prose">
          <p>Canvas by Ravi grew out of my curiosity, and my wish to learn, explore and share.</p>
          <p>Here I share my knowledge, experiences, thoughts and observations, from my work and from the rest of my life.</p>
          <p>
            I don&apos;t want this space to be limited to my own perspective. I&apos;d like you to share your knowledge, experiences and ideas too, so that we can learn from one
            another.
          </p>
          <p>The idea is to keep exploring, learning and evolving, without being tied to any one subject.</p>
          <p className="acts">
            <Link className="btn" href="/submit">
              Share your ideas
            </Link>
          </p>
        </div>
      </section>
      <section className="band night">
        <h2>My work so far</h2>
        <div className="path">
          {PATH.map(([when, role, text]) => (
            <div key={when} className="plaque" data-reveal data-tilt>
              <b>{when}</b>
              <h3>{role}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="band">
        <h2>Qualifications</h2>
        <dl className="creds">
          {CREDENTIALS.map(([name, text]) => (
            <div key={name} data-reveal>
              <dt>{name}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="band pale">
        <h2>What I explore</h2>
        <ul className="subjects">
          {TOPICS.map((t) => (
            <li key={t.slug}>
              <Link href={topicHref(t.slug)}>{t.name}</Link>
              <ObjectPicture topic={t.slug} />
              <span>{t.line}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="band">
        <div className="prose">
          <h2>What this site isn&apos;t</h2>
          <p>
            Nothing here is investment, tax or legal advice. I&apos;m not currently in practice as a Chartered Accountant, and I&apos;m not registered with SEBI. Reading an article doesn&apos;t make you a client. Please read the{" "}
            <Link href="/disclaimer">disclaimer</Link>.
          </p>
        </div>
      </section>
      <GetInTouch />
    </>
  );
}

export function SearchView() {
  return (
    <section className="band title search-page">
      <h1>Search</h1>
      <SearchBox id="page-search" />
    </section>
  );
}

export function PolicyView({ policy, all }: { policy: Policy; all: Policy[] }) {
  return (
    <>
      <header className="band title">
        <h1>{policy.title}</h1>
        <p>
          Draft for legal review before launch. Last changed on <time dateTime={policy.updatedAt}>{formatDate(policy.updatedAt)}</time>.
        </p>
      </header>
      <div className="band tight reading">
        <nav className="contents" aria-label="Policies">
          <b>Policies</b>
          {all.map((p) => (
            <Link key={p.slug} href={`/${p.slug}`} aria-current={p.slug === policy.slug ? "page" : undefined}>
              {p.title}
            </Link>
          ))}
        </nav>
        <div className="prose main" dangerouslySetInnerHTML={{ __html: policy.html }} />
      </div>
    </>
  );
}

export function NotFoundView() {
  return (
    <section className="band head-3d lost" data-topic="learning-personal-growth">
      <div>
        <h1>This page isn&apos;t here</h1>
        <p>It may have moved, or the link may be mistyped.</p>
        <p className="acts">
          <Link className="btn light" href="/blogs">
            Read the blogs
          </Link>
          <Link className="btn ghost" href="/search">
            Search the site
          </Link>
        </p>
      </div>
      <Spinner topic="learning-personal-growth" priority />
    </section>
  );
}
