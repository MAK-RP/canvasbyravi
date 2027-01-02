import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { getArticles, getVideos, TOPICS } from "@/lib/content";
import { breadcrumbs, pageMeta } from "@/lib/seo";
import { TopicView } from "@/views/pages";

type Props = PageProps<"/domains/[topic]">;

export const dynamicParams = false;
export const generateStaticParams = () => TOPICS.map((t) => ({ topic: t.slug }));

async function load(params: Props["params"]) {
  const { topic } = await params;
  return TOPICS.find((t) => t.slug === topic) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await load(params);
  return pageMeta(t.name, t.description, `/domains/${t.slug}`);
}

export default async function Page({ params }: Props) {
  const topic = await load(params);
  return (
    <>
      <JsonLd data={breadcrumbs([["Home", "/"], ["Blogs", "/blogs"], [topic.name, `/domains/${topic.slug}`]])} />
      <TopicView topic={topic} articles={await getArticles({ topic: topic.slug, locale: "all" })} videos={await getVideos({ topic: topic.slug })} />
    </>
  );
}
