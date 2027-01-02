import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { getArticle, getArticles, getRelated, getVideos } from "@/lib/content";
import { articleLd, breadcrumbs, pageMeta } from "@/lib/seo";
import { ArticleView } from "@/views/pages";

type Props = PageProps<"/friend-circle/[slug]">;

export async function generateStaticParams() {
  return (await getArticles({ from: "reader", locale: "all" })).map(({ slug }) => ({ slug }));
}

async function load(params: Props["params"]) {
  const article = await getArticle((await params).slug);
  if (!article || article.author.kind !== "reader") notFound();
  return article;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await load(params);
  const path = `/friend-circle/${a.slug}`;
  return pageMeta(a.title, a.summary, path, {
    authors: [{ name: a.author.name }],
    image: a.cover?.src ?? `/og/${a.slug}`,
    openGraph: { type: "article", publishedTime: a.publishedAt, modifiedTime: a.updatedAt, authors: [a.author.name] },
  });
}

export default async function Page({ params }: Props) {
  const article = await load(params);
  return (
    <>
      <JsonLd data={[articleLd(article), breadcrumbs([["Home", "/"], ["Friend Circle", "/friend-circle"], [article.title, `/friend-circle/${article.slug}`]])]} />
      <ArticleView article={article} related={await getRelated(article, 4)} videos={await getVideos()} />
    </>
  );
}
