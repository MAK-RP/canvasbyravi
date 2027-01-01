import { getArticles } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { ArticlesView } from "@/views/pages";

export const metadata = pageMeta("Articles", "Every article by CA Ravi Pant on finance, the share market, information security, spirituality and life lessons.", "/articles");

export default async function Page() {
  return <ArticlesView articles={await getArticles({ from: "house" })} />;
}
