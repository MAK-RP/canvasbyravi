/** The same pages and components as the real site, with a small router in place of Next.js. */
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Motion } from "@/components/motion";
import data from "@/generated/content.json";
import type { Article, Policy, Video } from "@/lib/content/types";
import { TOPICS } from "@/lib/content/topics";
import { HomeView } from "@/views/home";
import { AboutView, ArticlesView, ArticleView, FriendCircleView, NotFoundView, PolicyView, SearchView, SubmitView, TopicView, WatchView } from "@/views/pages";

const all = data.articles as Article[];
const videos = data.videos as Video[];
const policies = data.policies as Policy[];
const house = all.filter((a) => a.author.kind !== "reader");
const readers = all.filter((a) => a.author.kind === "reader");

function view(path: string): ReactNode {
  const [section = "", name] = path.slice(1).split("/");
  const article = all.find((a) => a.slug === name);
  if (article) {
    const others = all.filter((a) => a !== article && a.locale === article.locale);
    return <ArticleView article={article} related={[...others.filter((a) => a.topic === article.topic), ...others.filter((a) => a.topic !== article.topic)].slice(0, 4)} videos={videos} />;
  }
  const topic = section === "domains" && TOPICS.find((t) => t.slug === name);
  if (topic) return <TopicView topic={topic} articles={all.filter((a) => a.topic === topic.slug)} videos={videos.filter((v) => v.topic === topic.slug)} />;
  const policy = policies.find((p) => p.slug === section);
  if (policy) return <PolicyView policy={policy} all={policies} />;
  const pages: Record<string, ReactNode> = {
    "": <HomeView articles={house.filter((a) => a.locale === "en")} readers={readers} videos={videos.filter((v) => v.featured)} />,
    blogs: <ArticlesView articles={house} />,
    "audios-videos": <WatchView videos={videos} />,
    "friend-circle": <FriendCircleView articles={readers} />,
    submit: <SubmitView />,
    about: <AboutView />,
    search: <SearchView />,
  };
  return pages[section] ?? <NotFoundView />;
}

function App() {
  const path = usePathname();
  useEffect(() => {
    // Links written inside articles and policies.
    document.querySelectorAll<HTMLAnchorElement>('.prose a[href^="/"]').forEach((a) => a.setAttribute("href", `#${a.getAttribute("href")!.slice(1).replaceAll("/", "--")}`));
  }, [path]);
  return (
    <>
      <Header />
      <main id="content" tabIndex={-1} key={path}>
        {view(path)}
      </main>
      <Footer />
      <Motion />
    </>
  );
}

// The preview has no server, so every form answers the way the site does before launch.
window.fetch = async () => Response.json({ ok: false, code: "not_open" }, { status: 503 });
createRoot(document.getElementById("root")!).render(<App />);
