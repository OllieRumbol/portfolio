import { DraughtsCapture } from "@/components/drawings/DraughtsCapture";
import { JwtChecks } from "@/components/drawings/JwtChecks";
import { PicktimeBooking } from "@/components/drawings/PicktimeBooking";
import { Card } from "@/components/ui/Card";
import { Tag } from "@/components/ui/Tag";
import { usePlayOnHover } from "@/hooks/usePlayOnHover";
import type { ProjectCard as ProjectCardContent } from "@/types/content";
import styles from "@/pages/home/ProjectCards.module.css";

type ProjectCardsProps = {
  invite: string;
  cards: ProjectCardContent[];
};

const drawings = {
  jwt: JwtChecks,
  draughts: DraughtsCapture,
  picktime: PicktimeBooking,
};

// One project. Its drawing plays when the reader points at the card, focuses the drawing
// or taps it. The drawing can take focus, so a keyboard reader can play it too, and it
// has a label, so a reader who cannot see it gets the same facts (spec section 6.5, item 6).
function ProjectCard({ card }: { card: ProjectCardContent }) {
  const { state, cardProps } = usePlayOnHover();
  const Drawing = drawings[card.id];

  return (
    <Card {...cardProps}>
      <div
        className={styles.visual}
        role="img"
        aria-label={card.drawingLabel}
        tabIndex={0}
      >
        <Drawing state={state} hint={card.hint} />
      </div>
      <h2 className={styles.name}>{card.name}</h2>
      <p>{card.text}</p>
      <div className={styles.tags}>
        {card.tags.map((tag) => (
          <Tag key={tag} name={tag} />
        ))}
      </div>
    </Card>
  );
}

// The three featured projects, straight under the name, from .dock in d-modern-v3.html.
// They are the first thing to try on the page (spec section 6.5, item 5).
export function ProjectCards({ invite, cards }: ProjectCardsProps) {
  return (
    <div>
      <p className={styles.invite}>{invite}</p>
      <div className={styles.dock}>
        {cards.map((card) => (
          <ProjectCard key={card.id} card={card} />
        ))}
      </div>
    </div>
  );
}
