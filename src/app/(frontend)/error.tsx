"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="band title lost">
      <h1>This page didn&apos;t load</h1>
      <p>Something went wrong on our side. Try it once more.</p>
      <p className="acts">
        <button className="btn" onClick={reset}>
          Try again
        </button>
      </p>
    </section>
  );
}
