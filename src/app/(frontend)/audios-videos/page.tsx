import { JsonLd } from "@/components/json-ld";
import { getVideos } from "@/lib/content";
import { pageMeta, videoLd } from "@/lib/seo";
import { WatchView } from "@/views/pages";

export const metadata = pageMeta("Audios & Videos", "Explore, watch and listen. Videos, audio and podcasts by CA Ravi Pant on finance, security, spirituality and everyday life.", "/audios-videos");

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
