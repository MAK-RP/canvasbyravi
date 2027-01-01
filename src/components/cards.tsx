import Link from "next/link";
import type { ArticleSummary } from "@/lib/content/types";
import { getTopic } from "@/lib/content/topics";
import { articleHref, asset, formatDate } from "@/lib/site";
import { angleFor, ObjectPicture } from "./object-picture";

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

/** A box with depth. The object floats in front of it, and the whole card leans towards the pointer. */
export function ArticleCard({ article, size = "normal", heading: H = "h3" }: { article: ArticleSummary; size?: "normal" | "lead"; heading?: "h2" | "h3" }) {
  return (
    <article className={`card ${size}`} data-reveal>
      <div className="box" data-tilt data-topic={article.topic}>
        <div className="face">
          {article.cover ? (
            // eslint-disable-next-line @next/next/no-img-element -- sizes come from the CMS, which serves resized files
            <img className="cover" src={asset(article.cover.src)} alt={article.cover.alt} width={article.cover.width} height={article.cover.height} loading="lazy" decoding="async" />
          ) : (
            <ObjectPicture topic={article.topic} angle={size === "lead" ? 0 : angleFor(article.slug)} />
          )}
        </div>
      </div>
      <H lang={article.locale}>
        <Link href={articleHref(article)}>{article.title}</Link>
      </H>
      <p lang={article.locale}>{article.summary}</p>
      <Meta article={article} />
    </article>
  );
}

/** Reader articles are sheets of paper. The words and the writer's name carry them. */
export function ReaderCard({ article }: { article: ArticleSummary }) {
  return (
    <div className="sheet-wrap" data-reveal>
      <article className="paper" data-topic={article.topic} data-tilt>
        <ObjectPicture topic={article.topic} angle={angleFor(article.slug)} />
        <h3 lang={article.locale}>
          <Link href={articleHref(article)}>{article.title}</Link>
        </h3>
        <p lang={article.locale}>{article.summary}</p>
        <p className="by">
          {article.author.name}, on {getTopic(article.topic).name.toLowerCase()}
        </p>
      </article>
    </div>
  );
}
