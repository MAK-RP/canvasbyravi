import { getArticles, getVideos } from "@/lib/content";
import { HomeView } from "@/views/home";

export default async function Page() {
  const [articles, readers, videos] = await Promise.all([getArticles({ from: "house" }), getArticles({ from: "reader", limit: 2 }), getVideos({ featured: true })]);
  return <HomeView articles={articles} readers={readers} videos={videos} />;
}
