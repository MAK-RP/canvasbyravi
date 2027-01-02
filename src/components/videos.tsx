"use client";

import { useEffect, useRef, useState } from "react";
import type { Video } from "@/lib/content/types";
import { getTopic } from "@/lib/content/topics";
import { asset, formatLength } from "@/lib/site";
import { Icon } from "./icons";
import { angleFor, ObjectPicture } from "./object-picture";

/** Pictures made by scripts/fetch-stills.mjs come in two sizes. Ones from the CMS come in one. */
function stillSizes({ still, format }: Video, sizes: string) {
  if (!still?.startsWith("/videos/")) return { src: asset(still!) };
  const [small, large] = format === "long" ? [720, 1280] : [360, 720];
  return { src: asset(still), srcSet: `${asset(still)} ${small}w, ${asset(still.replace(".webp", "-hd.webp"))} ${large}w`, sizes };
}

function VideoCard({ video, onPlay }: { video: Video; onPlay: (v: Video) => void }) {
  return (
    <button type="button" className={`video ${video.format}`} onClick={() => onPlay(video)}>
      <span className="still" data-topic={video.topic} data-tilt>
        {video.still ? (
          // eslint-disable-next-line @next/next/no-img-element -- already the right size and format
          <img {...stillSizes(video, video.format === "long" ? "(max-width: 900px) 90vw, 840px" : "(max-width: 720px) 60vw, 240px")} alt="" width={video.format === "long" ? 720 : 360} height={video.format === "long" ? 405 : 640} loading="lazy" decoding="async" />
        ) : (
          <ObjectPicture topic={video.topic} angle={angleFor(video.id)} size="card" />
        )}
        <span className="play">
          <Icon name="play" />
        </span>
        {video.seconds && <span className="time">{formatLength(video.seconds)}</span>}
      </span>
      <b>{video.title}</b>
      <span className="about-video">
        {getTopic(video.topic).name}
        {video.sample && ", sample"}
      </span>
    </button>
  );
}

/** The one-file design preview can't load the YouTube player, so it links out instead. */
const CAN_EMBED = process.env.NEXT_PUBLIC_DESIGN_PREVIEW !== "true";

/** Nothing is requested from YouTube until someone presses play. */
function Player({ video, onClose }: { video: Video | null; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (video) dialog.current?.showModal();
    else dialog.current?.close();
  }, [video]);
  return (
    <dialog
      ref={dialog}
      className={`player ${video?.format ?? ""}`}
      aria-label={video?.title ?? "Video"}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {video && (
        <>
          <button type="button" className="icon" aria-label="Close video" onClick={onClose}>
            <Icon name="close" />
          </button>
          {video.youtubeId && CAN_EMBED ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`}
              title={video.title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
            />
          ) : (
            <div className="empty" data-topic={video.topic}>
              <ObjectPicture topic={video.topic} size="card" />
              <p>
                <b>{video.title}</b>
                {video.youtubeId
                  ? "On the real site, the video plays here. This preview can only link to it."
                  : "This is a sample. The video will play here once its YouTube link is added."}
              </p>
            </div>
          )}
          {video.youtubeId && (
            <p className="outside">
              <a href={`https://www.youtube.com/watch?v=${video.youtubeId}`} target="_blank" rel="noopener">
                Watch on YouTube
              </a>
            </p>
          )}
        </>
      )}
    </dialog>
  );
}

/** One video in the middle or at the end of an article. */
export function VideoPick({ video }: { video: Video }) {
  const [playing, setPlaying] = useState<Video | null>(null);
  return (
    <>
      <VideoCard video={video} onPlay={setPlaying} />
      <Player video={playing} onClose={() => setPlaying(null)} />
    </>
  );
}

export function VideoReel({ videos }: { videos: Video[] }) {
  const [playing, setPlaying] = useState<Video | null>(null);
  const reel = useRef<HTMLDivElement>(null);

  // Each card turns to face the middle of the row, like a curved wall of screens.
  useEffect(() => {
    const el = reel.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const turn = () => {
      frame = 0;
      const box = el.getBoundingClientRect();
      const cards = [...el.children] as HTMLElement[];
      const middles = cards.map((c) => c.offsetLeft + c.offsetWidth / 2 - el.scrollLeft - box.width / 2);
      cards.forEach((c, i) => c.style.setProperty("--d", Math.max(-1, Math.min(1, middles[i]! / box.width)).toFixed(3)));
    };
    const queue = () => (frame ||= requestAnimationFrame(turn));
    queue();
    el.addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
    };
  }, []);

  const move = (direction: 1 | -1) => reel.current?.scrollBy({ left: direction * reel.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <>
      <div className="reel" ref={reel} tabIndex={0} role="region" aria-label="Videos, scroll sideways">
        {videos.map((v) => (
          <VideoCard key={v.id} video={v} onPlay={setPlaying} />
        ))}
      </div>
      <div className="reel-buttons">
        <button type="button" className="icon" aria-label="Previous videos" onClick={() => move(-1)}>
          <Icon name="prev" />
        </button>
        <button type="button" className="icon" aria-label="Next videos" onClick={() => move(1)}>
          <Icon name="next" />
        </button>
      </div>
      <Player video={playing} onClose={() => setPlaying(null)} />
    </>
  );
}

export function VideoWall({ videos }: { videos: Video[] }) {
  const [playing, setPlaying] = useState<Video | null>(null);
  const group = (f: "long" | "short", title: string) => {
    const list = videos.filter((v) => v.format === f);
    return (
      list.length > 0 && (
        <section className="wall-group">
          <h2>{title}</h2>
          <div className={`wall ${f}`}>
            {list.map((v) => (
              <VideoCard key={v.id} video={v} onPlay={setPlaying} />
            ))}
          </div>
        </section>
      )
    );
  };
  return (
    <>
      {group("long", "Sit down and watch")}
      {group("short", "Short ones")}
      <Player video={playing} onClose={() => setPlaying(null)} />
    </>
  );
}

/** Two slow columns of video stills, lying back in space. Decoration for the top of the Watch page. */
export function ScreenWall({ videos }: { videos: Video[] }) {
  const stills = videos.filter((v) => v.still && v.format === "long");
  const middle = Math.ceil(stills.length / 2);
  return (
    <div className="screens-window" aria-hidden="true">
      <div className="screens">
        {[stills.slice(0, middle), stills.slice(middle)].map((column, c) => (
          <div key={c} className="column" data-run>
            {[...column, ...column, ...column].map((v, i) => (
              // eslint-disable-next-line @next/next/no-img-element -- already the right size and format
              <img key={i} {...stillSizes(v, "(max-width: 820px) 50vw, 380px")} alt="" width={720} height={405} decoding="async" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
