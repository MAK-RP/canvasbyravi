import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { getArticle, getArticles, getRelated, getVideos } from "@/lib/content";
import { articleLd, breadcrumbs, pageMeta } from "@/lib/seo";
import { ArticleView } from "@/views/pages";

type Props = PageProps<"/community/[slug]">;

export async function generateStaticParams() {
  return (await getArticles({ from: "reader" })).map(({ slug }) => ({ slug }));
}

async function load(params: Props["params"]) {
  const article = await getArticle((await params).slug);
  if (!article || article.author.kind !== "reader") notFound();
  return article;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await load(params);
  const path = `/community/${a.slug}`;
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
      <JsonLd data={[articleLd(article), breadcrumbs([["Home", "/"], ["Written by readers", "/community"], [article.title, `/community/${article.slug}`]])]} />
      <ArticleView article={article} related={await getRelated(article, 4)} videos={await getVideos()} />
    </>
  );
}
