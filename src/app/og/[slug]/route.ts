import { getArticle, getArticles } from "@/lib/content";
import { shareImage } from "@/lib/share-image";

/** /og/site is the general picture. /og/<article> carries that article's title. */
export const generateStaticParams = async () => [{ slug: "site" }, ...(await getArticles({ locale: "all" })).map(({ slug }) => ({ slug }))];

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug === "site") return shareImage("Exploring ideas. Sharing experiences. Learning together.");
  const article = await getArticle(slug);
  return article ? shareImage(article.title, article.topic) : new Response("Not found", { status: 404 });
}
