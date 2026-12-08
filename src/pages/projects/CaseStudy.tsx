import type { ComponentType } from "react";
import { DraughtsCapture } from "@/components/drawings/DraughtsCapture";
import { JwtChecks } from "@/components/drawings/JwtChecks";
import { PicktimeBooking } from "@/components/drawings/PicktimeBooking";
import { PortfolioBuild } from "@/components/drawings/PortfolioBuild";
import { Stat } from "@/components/ui/Stat";
import { Tag } from "@/components/ui/Tag";
import { usePlayOnView, type PlayState } from "@/hooks/usePlayOnView";
import { CodeText } from "@/pages/projects/CodeText";
import { HowItsBuilt } from "@/pages/projects/HowItsBuilt";
import type { CaseStudy as CaseStudyContent } from "@/types/content";
import styles from "@/pages/projects/CaseStudy.module.css";

type CaseStudyProps = { study: CaseStudyContent };

type DrawingName = NonNullable<CaseStudyContent["drawing"]>["name"];

// The drawings from the home page's project cards, and the Portfolio drawing.
const drawings: Record<DrawingName, ComponentType<{ state: PlayState }>> = {
  jwt: JwtChecks,
  draughts: DraughtsCapture,
  picktime: PicktimeBooking,
  portfolio: PortfolioBuild,
};

const externalLink = { target: "_blank", rel: "noopener noreferrer" };

// One featured project, from .case in projects-v3.html, in the four parts of spec section
// 6.1.5, item 2: the problem, how it's built, the result, and the technology and links.
// The drawing plays when it comes on screen, and stays beside the story on a wide screen.
export function CaseStudy({ study }: CaseStudyProps) {
  const { ref, state, replay } = usePlayOnView<HTMLDivElement>();
  const drawing = study.drawing;
  const Drawing = drawing && drawings[drawing.name];
  const headingId = `${study.id}-heading`;

  return (
    <section id={study.id} className={styles.case} aria-labelledby={headingId}>
      {drawing && Drawing && (
        <figure className={styles.specimen}>
          <div
            ref={ref}
            className={styles.visual}
            role="img"
            aria-label={drawing.label}
          >
            <Drawing state={state} />
          </div>
          <figcaption className={styles.caption}>
            <span>{drawing.caption}</span>
            {/* Only when the drawing can play: not without JavaScript, and not with
                reduced motion, where it always shows finished. */}
            {state !== "finished" && (
              <button
                type="button"
                className={styles.replay}
                aria-label={`Replay the ${study.name} drawing`}
                onClick={replay}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 12a9 9 0 1 0 3-6.7" />
                  <path d="M3 4v5h5" />
                </svg>
                Replay
              </button>
            )}
          </figcaption>
        </figure>
      )}

      <div className={styles.story}>
        <p className={styles.kicker}>{study.kicker}</p>
        <h2 id={headingId}>{study.name}</h2>
        <p className={styles.summary}>{study.summary}</p>

        <h3>Problem</h3>
        {study.note && (
          <p className={styles.note}>
            {study.note.text}{" "}
            <a href={study.note.link.href} {...externalLink}>
              {study.note.link.label}
            </a>
            .
          </p>
        )}
        <p>
          <CodeText text={study.problem} />
        </p>

        <h3>How it’s built</h3>
        <HowItsBuilt parts={study.parts} lanes={study.lanes} />
        {study.also && (
          <p className={styles.also}>
            <strong>{study.also.lead}</strong>
            {study.also.text}
          </p>
        )}

        <h3>Result</h3>
        {study.results.length > 0 && (
          <div className={styles.stats}>
            {study.results.map((stat) => (
              <Stat key={stat.label} stat={stat} />
            ))}
          </div>
        )}
        <p className={styles.counted}>{study.countedOn}</p>

        <h3>Built with</h3>
        <div className={styles.stack}>
          {study.technology.map((name) => (
            <Tag key={name} name={name} />
          ))}
        </div>
        <div className={styles.stack}>
          {study.links.map((link, index) => (
            <a
              key={link.href}
              className={
                index === 0
                  ? `${styles.button} ${styles.primary}`
                  : styles.button
              }
              href={link.href}
              {...externalLink}
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
