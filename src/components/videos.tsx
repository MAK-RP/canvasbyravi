"use client";

import { useEffect, useRef, useState } from "react";
import type { Video } from "@/lib/content/types";
import { getTopic } from "@/lib/content/topics";
import { formatLength } from "@/lib/site";
import { Art, cropFor } from "./art";
import { Icon } from "./icons";

function VideoCard({ video, onPlay }: { video: Video; onPlay: (v: Video) => void }) {
  return (
    <button type="button" className={`video ${video.format}`} onClick={() => onPlay(video)}>
      <span className="still" data-topic={video.topic}>
        <Art topic={video.topic} crop={cropFor(video.id)} />
        <span className="play">
          <Icon name="play" />
        </span>
        {video.seconds && <span className="time">{formatLength(video.seconds)}</span>}
      </span>
      <b>{video.title}</b>
      <span className="topic">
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
    <dialog ref={dialog} className={`player ${video?.format ?? ""}`} aria-label={video?.title ?? "Video"} onClose={onClose} onClick={(e) => e.target === e.currentTarget && onClose()}>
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
              <Art topic={video.topic} />
              <p>
                <b>{video.title}</b>
                {video.youtubeId ? "On the real site, the video plays here. This preview can only link to it." : "This is a sample. The video will play here once its YouTube link is added."}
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

export function VideoReel({ videos }: { videos: Video[] }) {
  const [playing, setPlaying] = useState<Video | null>(null);
  const reel = useRef<HTMLDivElement>(null);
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

const FORMATS = [
  ["all", "All"],
  ["short", "Short"],
  ["long", "Long"],
] as const;

export function VideoWall({ videos }: { videos: Video[] }) {
  const [playing, setPlaying] = useState<Video | null>(null);
  const [format, setFormat] = useState<"all" | "short" | "long">("all");
  const group = (f: "long" | "short", title: string) => {
    const list = videos.filter((v) => v.format === f);
    return (
      (format === "all" || format === f) &&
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
      <div className="chips" role="group" aria-label="Video length">
        {FORMATS.map(([value, label]) => (
          <button key={value} type="button" className="chip" aria-pressed={format === value} onClick={() => setFormat(value)}>
            {label}
          </button>
        ))}
      </div>
      {group("long", "Sit down and watch")}
      {group("short", "Short ones")}
      <Player video={playing} onClose={() => setPlaying(null)} />
    </>
  );
}
