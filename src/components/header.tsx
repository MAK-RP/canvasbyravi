"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAV, SITE } from "@/lib/site";
import { Coin } from "./brand";
import { Icon } from "./icons";
import { SearchBox } from "./search-box";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const bar = useRef<HTMLElement>(null);

  // Close everything when the page changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
    setSearching(false);
  }

  useEffect(() => {
    if (searching) dialog.current?.showModal();
    else dialog.current?.close();
  }, [searching]);

  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearching(true);
      }
      if (e.key === "Escape") setOpen(false);
    };
    let frame = 0;
    const measure = () => {
      frame = 0;
      const length = document.documentElement.scrollHeight - innerHeight;
      bar.current?.style.setProperty("--read", String(length > 0 ? scrollY / length : 0));
    };
    const scroll = () => (frame ||= requestAnimationFrame(measure));
    addEventListener("keydown", keys);
    addEventListener("scroll", scroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("keydown", keys);
      removeEventListener("scroll", scroll);
    };
  }, []);

  return (
    <header className="top" ref={bar}>
      <Link className="brand" href="/" aria-label={`${SITE.name}, home`}>
        <Coin />
        <span>{SITE.name}</span>
      </Link>
      <nav id="main-nav" aria-label="Main" data-open={open}>
        {NAV.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={pathname === href ? "page" : pathname.startsWith(`${href}/`) ? "true" : undefined}>
            {label}
          </Link>
        ))}
      </nav>
      <button type="button" className="icon" aria-label="Search" onClick={() => setSearching(true)}>
        <Icon name="search" />
      </button>
      <button type="button" className="icon burger" aria-label="Menu" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>
        <Icon name={open ? "close" : "menu"} />
      </button>
      <i className="read" aria-hidden="true" />
      <dialog
        ref={dialog}
        className="search"
        aria-label="Search"
        onClose={() => setSearching(false)}
        onClick={(e) => e.target === e.currentTarget && setSearching(false)}
      >
        {searching && (
          <div className="sheet">
            <button type="button" className="icon" aria-label="Close search" onClick={() => setSearching(false)}>
              <Icon name="close" />
            </button>
            <SearchBox id="dialog-search" autoFocus onPick={() => setSearching(false)} />
          </div>
        )}
      </dialog>
    </header>
  );
}
