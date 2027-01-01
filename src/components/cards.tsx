import Link from "next/link";
import type { ArticleSummary } from "@/lib/content/types";
import { getTopic } from "@/lib/content/topics";
import { articleHref, formatDate } from "@/lib/site";
import { Art, cropFor } from "./art";

export function Cover({ article, whole }: { article: ArticleSummary; whole?: boolean }) {
  return (
    <div className="cover" data-topic={article.topic}>
      {article.cover ? (
        // eslint-disable-next-line @next/next/no-img-element -- sizes come from the CMS, which serves resized files
        <img {...article.cover} alt={article.cover.alt} loading="lazy" decoding="async" />
      ) : (
        <Art topic={article.topic} crop={whole ? 0 : cropFor(article.slug)} />
      )}
    </div>
  );
}

export function Meta({ article }: { article: ArticleSummary }) {
  return (
    <p className="meta">
      <span>{getTopic(article.topic).name}</span>
      <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
      <span>{article.readingMinutes} min read</span>
      {article.sample && <span className="sample">Sample</span>}
    </p>
  );
}

export function ArticleCard({ article, size = "normal", heading: H = "h3" }: { article: ArticleSummary; size?: "normal" | "lead" | "row"; heading?: "h2" | "h3" }) {
  return (
    <article className={`card ${size}`} data-reveal>
      <Cover article={article} whole={size === "lead"} />
      <div>
        <H lang={article.locale}>
          <Link href={articleHref(article)}>{article.title}</Link>
        </H>
        <p lang={article.locale}>{article.summary}</p>
        <Meta article={article} />
      </div>
    </article>
  );
}

/** Reader articles have no picture. The words and the writer's name carry them. */
export function ReaderCard({ article }: { article: ArticleSummary }) {
  return (
    <article className="letter-card" data-topic={article.topic} data-reveal>
      <h3 lang={article.locale}>
        <Link href={articleHref(article)}>{article.title}</Link>
      </h3>
      <p lang={article.locale}>{article.summary}</p>
      <p className="by">
        {article.author.name}, on {getTopic(article.topic).name.toLowerCase()}
      </p>
    </article>
  );
}
