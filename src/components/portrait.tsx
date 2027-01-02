import { TOPICS } from "@/lib/content/topics";
import { asset } from "@/lib/site";
import { ObjectPicture } from "./object-picture";

/** Ravi's photo with the topic objects around it. The still objects step aside when the 3D ones arrive. */
export function Portrait() {
  return (
    <figure className="portrait">
      <div className="disc" data-orbit>
        {/* eslint-disable-next-line @next/next/no-img-element -- a small file that must load first */}
        <img src={asset("/images/ravi.webp")} alt="Ravi Pant, smiling, seated in a café" width={400} height={400} fetchPriority="high" />
      </div>
      <div className="stills" aria-hidden="true">
        {TOPICS.map((t) => (
          <ObjectPicture key={t.slug} topic={t.slug} eager />
        ))}
      </div>
    </figure>
  );
}
