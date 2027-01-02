import { getArticles } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { FriendCircleView } from "@/views/pages";

export const metadata = pageMeta("Friend Circle", "A space for sharing knowledge, experiences and perspectives, and learning from one another. Contributions from friends of Canvas by Ravi.", "/friend-circle");

export default async function Page() {
  return <FriendCircleView articles={await getArticles({ from: "reader", locale: "all" })} />;
}
