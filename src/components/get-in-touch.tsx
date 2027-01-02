import { ContactForm } from "./forms";

/** Ravi's email address is never shown. People write through the form. */
export function GetInTouch() {
  return (
    <section className="band touch">
      <div className="touch-box" data-topic="governance-risk" data-reveal>
        <div>
          <h2>Get in touch</h2>
          <p>Share a thought, an idea, an experience or an opportunity to collaborate.</p>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
