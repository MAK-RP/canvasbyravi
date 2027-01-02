import { SITE } from "@/lib/site";

/** The address comes from NEXT_PUBLIC_CONTACT_EMAIL, so that it isn't written in this public repository. Without one, the button opens LinkedIn. */
export function GetInTouch() {
  return (
    <section className="band touch">
      <div className="touch-box" data-topic="governance-risk" data-reveal data-tilt>
        <div>
          <h2>Get in touch</h2>
          <p>Share a thought, an idea, an experience or an opportunity to collaborate.</p>
        </div>
        <div>
          <a className="btn light" href={SITE.email ? `mailto:${SITE.email}` : SITE.linkedin} rel="noopener">
            Write to Ravi
          </a>
          {SITE.email && <p>{SITE.email}</p>}
        </div>
      </div>
    </section>
  );
}
