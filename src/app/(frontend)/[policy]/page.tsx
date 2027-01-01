import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPolicies, getPolicy } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { PolicyView } from "@/views/pages";

type Props = PageProps<"/[policy]">;

export const dynamicParams = false;
export const generateStaticParams = async () => (await getPolicies()).map((p) => ({ policy: p.slug }));

const load = async (params: Props["params"]) => (await getPolicy((await params).policy)) ?? notFound();

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await load(params);
  return pageMeta(p.title, `${p.title} for ${SITE.name}.`, `/${p.slug}`);
}

export default async function Page({ params }: Props) {
  return <PolicyView policy={await load(params)} all={await getPolicies()} />;
}
