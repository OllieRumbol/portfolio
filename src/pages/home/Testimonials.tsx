import { useState } from "react";
import { useHydrated } from "@/hooks/useHydrated";
import type { Testimonial } from "@/types/content";
import styles from "@/pages/home/Testimonials.module.css";

type VoiceProps = { testimonial: Testimonial; hidden: boolean };

// One colleague: the pull quote, who said it, and the whole testimonial behind a link
// that opens it in place. The owner chose this on 2026-12-04: option C in
// docs/design/mockups/testimonials-options.html.
function Voice({ testimonial, hidden }: VoiceProps) {
  const [firstName] = testimonial.name.split(" ");

  return (
    <div className={styles.voice} hidden={hidden}>
      <figure className={styles.figure}>
        <blockquote className={styles.quote}>
          “{testimonial.pullQuote}”
        </blockquote>
        <figcaption className={styles.said}>
          <strong>{testimonial.name}</strong>, {testimonial.role} at{" "}
          {testimonial.company}
        </figcaption>
      </figure>
      <details className={styles.details}>
        <summary>{`Read ${firstName}’s full testimonial`}</summary>
        <div className={styles.full}>
          {testimonial.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </details>
    </div>
  );
}

type TestimonialsProps = { testimonials: Testimonial[] };

// Six colleagues, one voice at a time, from .voices in d-modern-v3.html. The text is in
// the pre-rendered HTML, so nothing loads at run time (spec section 4.1, defect 10).
// Before the script runs, every voice shows, one after another, and the name buttons,
// which need the script, are left out (plan section 3.5).
export function Testimonials({ testimonials }: TestimonialsProps) {
  const hydrated = useHydrated();
  const [chosen, setChosen] = useState(testimonials[0]?.name);

  return (
    <section className={styles.voices} aria-label="Testimonials">
      <div className={styles.list}>
        {testimonials.map((testimonial) => (
          <Voice
            key={testimonial.name}
            testimonial={testimonial}
            hidden={hydrated && testimonial.name !== chosen}
          />
        ))}
      </div>
      {hydrated && (
        <div
          className={styles.people}
          role="group"
          aria-label="Choose a colleague"
        >
          {testimonials.map(({ name }) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === chosen}
              onClick={() => setChosen(name)}
            >
              {name}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
