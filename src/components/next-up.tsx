"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ArticleSummary } from "@/lib/content/types";
import { articleHref } from "@/lib/site";
import { Icon } from "./icons";
import { ObjectPicture } from "./object-picture";

/** A small bar that appears once someone is well into an article. It shows the time left and the next article, and steps aside at the end. */
export function NextUp({ next, minutes }: { next: ArticleSummary; minutes: number }) {
  const mark = useRef<HTMLSpanElement>(null);
  const [show, setShow] = useState(false);
  const [closed, setClosed] = useState(false);
  const [left, setLeft] = useState(minutes);

  useEffect(() => {
    const body = mark.current?.closest("article")?.querySelector<HTMLElement>(".main");
    if (!body) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const box = body.getBoundingClientRect();
      const read = (innerHeight * 0.75 - box.top) / box.height;
      setShow(read > 0.3 && box.bottom > innerHeight * 0.7);
      setLeft(Math.max(1, Math.ceil(minutes * (1 - read))));
    };
    const queue = () => (frame ||= requestAnimationFrame(measure));
    queue();
    addEventListener("scroll", queue, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", queue);
    };
  }, [minutes]);

  return (
    <>
      <span ref={mark} hidden />
      <aside className="next-up" data-show={show && !closed} aria-label="Next article" inert={!show || closed}>
        <ObjectPicture topic={next.topic} />
        <p>
          <span>About {left} min left. Next:</span>
          <Link href={articleHref(next)} prefetch={false}>
            {next.title}
          </Link>
        </p>
        <button type="button" className="icon" aria-label="Hide this bar" onClick={() => setClosed(true)}>
          <Icon name="close" />
        </button>
      </aside>
    </>
  );
}
