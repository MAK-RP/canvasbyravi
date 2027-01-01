import { JsonLd } from "@/components/json-ld";
import { getVideos } from "@/lib/content";
import { pageMeta, videoLd } from "@/lib/seo";
import { WatchView } from "@/views/pages";

export const metadata = pageMeta("Watch", "Short and long videos by CA Ravi Pant on finance, the share market, information security and spiritual life.", "/watch");

export default async function Page() {
  const videos = await getVideos();
  const ld = videoLd(videos);
  return (
    <>
      {ld.length > 0 && <JsonLd data={ld} />}
      <WatchView videos={videos} />
    </>
  );
}
