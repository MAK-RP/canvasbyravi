import { getArticles } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { CommunityView } from "@/views/pages";

export const metadata = pageMeta("Written by readers", "Articles by readers of Canvas by Ravi, each read by an editor before it is published.", "/community");

export default async function Page() {
  return <CommunityView articles={await getArticles({ from: "reader" })} />;
}
