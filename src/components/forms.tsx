"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { z } from "zod";
import { SITE } from "@/lib/site";
import { TOPICS } from "@/lib/content/topics";
import type { TopicSlug } from "@/lib/content/types";
import { Turnstile, TOKEN } from "./turnstile";
import { contactSchema, fieldErrors, MIN_WORDS, newsletterSchema, submissionSchema, wordCount, type FormResult } from "@/lib/forms";

const PROBLEM = {
  rate_limited: "That's a lot of tries in a short time. Wait a few minutes, then try again.",
  error: "We couldn't send this. Check your connection and try again.",
};

async function send(path: string, schema: z.ZodType, values: unknown, turnstileToken: FormDataEntryValue | null): Promise<FormResult> {
  const parsed = schema.safeParse(values);
  if (!parsed.success) return { ok: false, code: "invalid", fields: fieldErrors(parsed.error) };
  try {
    const response = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...(parsed.data as object), ...(turnstileToken ? { turnstileToken } : {}) }) });
    return (await response.json()) as FormResult;
  } catch {
    return { ok: false, code: "error" };
  }
}

/** Hidden from people and screen readers. Bots fill it in. */
const Trap = () => (
  <div className="trap" aria-hidden="true">
    <label>
      Website
      <input name="website" tabIndex={-1} autoComplete="off" />
    </label>
  </div>
);

export function Newsletter() {
  const [state, setState] = useState<FormResult | "busy" | null>(null);
  const invalid = state && state !== "busy" && !state.ok && state.code === "invalid" ? state.fields : {};
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setState("busy");
    setState(await send("/forms/newsletter", newsletterSchema, { email: form.get("email"), consent: form.get("consent") === "on", website: form.get("website") }, form.get(TOKEN)));
  };
  if (state && state !== "busy" && state.ok)
    return (
      <p className="done" role="status">
        Check your inbox and confirm your address. Then you&apos;re on the list.
      </p>
    );
  return (
    <form className="signup" onSubmit={submit} noValidate>
      <label htmlFor="news-email">Your email</label>
      <div className="row">
        <input id="news-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!invalid.email} aria-describedby="news-status" />
        <button className="btn light" disabled={state === "busy"}>
          Subscribe
        </button>
      </div>
      <label className="tick">
        <input id="news-consent" type="checkbox" name="consent" aria-invalid={!!invalid.consent} aria-describedby="news-status" />
        <span>
          Email me when something new is published. I can unsubscribe at any time. <Link href="/privacy">Privacy policy</Link>
        </span>
      </label>
      <Trap />
      <Turnstile />
      <p id="news-status" role="status">
        {state === "busy"
          ? "Sending…"
          : (invalid.email ?? invalid.consent ?? invalid.turnstile ?? (state && !state.ok && state.code !== "invalid" ? (state.code === "not_open" ? "Email sign-up isn't open yet, so your address wasn't saved." : PROBLEM[state.code]) : ""))}
      </p>
    </form>
  );
}

export function ContactForm() {
  const [state, setState] = useState<FormResult | "busy" | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const errors = state && state !== "busy" && !state.ok && state.code === "invalid" ? state.fields : {};
  const problem = state && state !== "busy" && !state.ok && state.code !== "invalid" ? state.code : null;
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setState("busy");
    const values = { name: form.get("name"), email: form.get("email"), message: form.get("message"), consent: form.get("consent") === "on", website: form.get("website") };
    const result = await send("/forms/contact", contactSchema, values, form.get(TOKEN));
    setState(result);
    if (!result.ok && result.code === "invalid") requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
  };
  const field = (name: string) => ({ id: `c-${name}`, name, "aria-invalid": !!errors[name], "aria-describedby": errors[name] ? `c-${name}-error` : undefined });
  const error = (name: string) =>
    errors[name] && (
      <small className="error" id={`c-${name}-error`}>
        {errors[name]}
      </small>
    );
  if (state && state !== "busy" && state.ok)
    return (
      <p className="done" role="status">
        Thank you. Your message is on its way to Ravi.
      </p>
    );
  return (
    <form ref={formRef} className="contact" onSubmit={submit} noValidate>
      <div className="pair">
        <p>
          <label htmlFor="c-name">Your name</label>
          <input {...field("name")} autoComplete="name" />
          {error("name")}
        </p>
        <p>
          <label htmlFor="c-email">Email for the reply</label>
          <input {...field("email")} type="email" autoComplete="email" />
          {error("email")}
        </p>
      </div>
      <p>
        <label htmlFor="c-message">Your message</label>
        <textarea {...field("message")} rows={5} maxLength={4000} />
        {error("message")}
      </p>
      <div>
        <label className="tick">
          <input type="checkbox" {...field("consent")} />
          <span>
            Use my details to reply to me, as the <Link href="/privacy">privacy policy</Link> explains.
          </span>
        </label>
        {error("consent")}
      </div>
      <Trap />
      <Turnstile />
      {error("turnstile")}
      <button className="btn light" disabled={state === "busy"}>
        {state === "busy" ? "Sending…" : "Send message"}
      </button>
      <p role="status">
        {problem === "not_open" ? (
          <>
            Messages aren&apos;t open yet, so nothing was sent. You can reach Ravi on <a href={SITE.linkedin}>LinkedIn</a>.
          </>
        ) : (
          problem && PROBLEM[problem]
        )}
      </p>
    </form>
  );
}

type Draft = { name: string; email: string; topic: TopicSlug | ""; title: string; body: string };
const EMPTY: Draft = { name: "", email: "", topic: "", title: "", body: "" };
const KEY = "canvas-draft";

export function SubmitForm() {
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [ticks, setTicks] = useState({ original: false, consent: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"" | "busy" | "sent" | "not_open" | "rate_limited" | "error">("");
  const formRef = useRef<HTMLFormElement>(null);

  // The draft lives only in this browser. It is read after the first paint so the server and browser agree.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- browser storage can't be read while rendering on the server
      if (saved) setDraft({ ...EMPTY, ...(JSON.parse(saved) as Partial<Draft>) });
    } catch {}
  }, []);

  const change = (patch: Partial<Draft>) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    setErrors((old) => Object.fromEntries(Object.entries(old).filter(([k]) => !(k in patch))));
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  };
  const clear = () => {
    setDraft(EMPTY);
    setErrors({});
    setState("");
    try {
      localStorage.removeItem(KEY);
    } catch {}
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setState("busy");
    const form = new FormData(e.currentTarget);
    const result = await send("/forms/submissions", submissionSchema, { ...draft, ...ticks, website: form.get("website") }, form.get(TOKEN));
    if (result.ok) {
      clear();
      setState("sent");
    } else if (result.code === "invalid") {
      setErrors(result.fields);
      setState("");
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
    } else setState(result.code);
  };

  const words = wordCount(draft.body);
  const field = (name: string) => ({ id: `w-${name}`, name, "aria-invalid": !!errors[name], "aria-describedby": errors[name] ? `w-${name}-error` : undefined });
  const error = (name: string) =>
    errors[name] && (
      <small className="error" id={`w-${name}-error`}>
        {errors[name]}
      </small>
    );

  if (state === "sent")
    return (
      <div className="done" role="status">
        <h2>Thank you. Now check your inbox.</h2>
        <p>Open the link we sent to confirm your email address. After that, an editor will read your article.</p>
        <button type="button" className="btn" onClick={() => setState("")}>
          Write another
        </button>
      </div>
    );

  return (
    <div className="writer">
      <form ref={formRef} onSubmit={submit} noValidate>
        <div className="pair">
          <p>
            <label htmlFor="w-name">Name to publish with</label>
            <input {...field("name")} autoComplete="name" value={draft.name} onChange={(e) => change({ name: e.target.value })} />
            {error("name")}
          </p>
          <p>
            <label htmlFor="w-email">Email, never shown</label>
            <input {...field("email")} type="email" autoComplete="email" value={draft.email} onChange={(e) => change({ email: e.target.value })} />
            {error("email")}
          </p>
        </div>
        <p>
          <label htmlFor="w-topic">Topic</label>
          <select {...field("topic")} value={draft.topic} onChange={(e) => change({ topic: e.target.value as TopicSlug })}>
            <option value="" disabled>
              Choose one
            </option>
            {TOPICS.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.name}
              </option>
            ))}
          </select>
          {error("topic")}
        </p>
        <p>
          <label htmlFor="w-title">Title</label>
          <input {...field("title")} maxLength={110} value={draft.title} onChange={(e) => change({ title: e.target.value })} />
          {error("title")}
        </p>
        <p>
          <label htmlFor="w-body">Your article</label>
          <textarea {...field("body")} rows={14} placeholder="Leave an empty line between paragraphs." value={draft.body} onChange={(e) => change({ body: e.target.value })} />
          <span className="tally">
            <span className="bar" aria-hidden="true">
              <i style={{ transform: `scaleX(${Math.min(1, words / MIN_WORDS)})` }} />
            </span>
            {words < MIN_WORDS ? `${words} of ${MIN_WORDS} words` : `${words} words`}
          </span>
          {error("body")}
        </p>
        <label className="tick">
          <input type="checkbox" {...field("original")} checked={ticks.original} onChange={(e) => setTicks({ ...ticks, original: e.target.checked })} />
          <span>
            This is my own work, and it follows the <Link href="/contributors">contributor guidelines</Link>.
          </span>
        </label>
        {error("original")}
        <label className="tick">
          <input type="checkbox" {...field("consent")} checked={ticks.consent} onChange={(e) => setTicks({ ...ticks, consent: e.target.checked })} />
          <span>
            Use my name, email and article to review and publish it, as the <Link href="/privacy">privacy policy</Link> explains.
          </span>
        </label>
        {error("consent")}
        <Trap />
        <Turnstile />
        {error("turnstile")}
        <div className="acts">
          <button className="btn" disabled={state === "busy"}>
            {state === "busy" ? "Sending…" : "Send for review"}
          </button>
          <button type="button" className="text" onClick={clear}>
            Clear draft
          </button>
        </div>
        <p role="status" className="status">
          {state === "not_open" ? "Submissions aren't open yet, so nothing was sent. Your draft is saved in this browser." : state === "error" || state === "rate_limited" ? PROBLEM[state] : ""}
        </p>
      </form>
      <aside className="page" data-topic={draft.topic || undefined} aria-label="Preview">
        <p className="by">{draft.name || "Your name"}</p>
        <h2>{draft.title || "Your title"}</h2>
        {(draft.body.trim() || "As you write, your article appears here the way readers will see it.").split(/\n\s*\n/).map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </aside>
    </div>
  );
}
