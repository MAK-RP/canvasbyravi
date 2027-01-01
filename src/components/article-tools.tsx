"use client";

import { useEffect, useState } from "react";
import type { Heading } from "@/lib/content/types";
import { Icon } from "./icons";

export function Contents({ headings, label = "In this article" }: { headings: Heading[]; label?: string }) {
  const [current, setCurrent] = useState<string>();
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent(e.target.id);
      },
      { rootMargin: "-12% 0px -70% 0px" },
    );
    headings.forEach((h) => {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [headings]);
  return (
    <nav className="contents" aria-label={label}>
      <b>{label}</b>
      {headings.map((h) => (
        <a key={h.id} href={`#${h.id}`} aria-current={current === h.id ? "true" : undefined}>
          {h.text}
        </a>
      ))}
    </nav>
  );
}

export function Share({ title, url }: { title: string; url: string }) {
  const [status, setStatus] = useState("");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setStatus("Link copied");
    } catch {
      setStatus("Copying was blocked. Copy the address from your browser instead.");
    }
  };
  const text = encodeURIComponent(title);
  const link = encodeURIComponent(url);
  return (
    <div className="share">
      <b>Share</b>
      <button type="button" className="chip" onClick={copy}>
        <Icon name="link" /> Copy link
      </button>
      <a className="chip" href={`https://wa.me/?text=${text}%20${link}`} target="_blank" rel="noopener">
        WhatsApp
      </a>
      <a className="chip" href={`https://www.linkedin.com/sharing/share-offsite/?url=${link}`} target="_blank" rel="noopener">
        LinkedIn
      </a>
      <span role="status">{status}</span>
    </div>
  );
}
