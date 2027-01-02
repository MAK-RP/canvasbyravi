import { getArticles } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { ArticlesView } from "@/views/pages";

export const metadata = pageMeta("Blogs", "Ideas, knowledge, observations and reflections by CA Ravi Pant on finance, business, governance, security, philosophy, yoga and learning.", "/blogs");

export default async function Page() {
  return <ArticlesView articles={await getArticles({ from: "house", locale: "all" })} />;
}
