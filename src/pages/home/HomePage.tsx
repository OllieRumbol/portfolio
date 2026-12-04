import { useId } from "react";
import { Link as RouterLink } from "react-router";
import { ContactCta } from "@/components/site/ContactCta";
import { Chip } from "@/components/ui/Chip";
import { claudeTeaser } from "@/content/claude";
import { careerBlocks, pageSuiteRoles } from "@/content/experience";
import { profile } from "@/content/profile";
import { projectCards, projectsInvite } from "@/content/projects";
import { closingContact, pages } from "@/content/site";
import { testimonials } from "@/content/testimonials";
import { pageMeta } from "@/lib/pageMeta";
import { Bullseye } from "@/pages/home/Bullseye";
import { CareerStrip } from "@/pages/home/CareerStrip";
import { ClaudeTeaser } from "@/pages/home/ClaudeTeaser";
import { ProjectCards } from "@/pages/home/ProjectCards";
import { Testimonials } from "@/pages/home/Testimonials";
import styles from "@/pages/home/HomePage.module.css";

export const meta = () => pageMeta(pages.home);

// The place the owner works now, for the line above his name.
const current = careerBlocks.find((block) => block.end === "now");

export default function HomePage() {
  const closingHeadingId = useId();
  const [lede, ...rest] = profile.summary;
  const jobLine = current
    ? `${profile.jobTitle} at ${current.place}`
    : profile.jobTitle;

  return (
    <main className="wrap">
      {/* The introduction (spec section 6.1.1). The owner chose this layout on 2026-12-03:
          option B in docs/design/mockups/title-summary-options.html. */}
      <header className={styles.hero}>
        <Chip text={jobLine} />
        <Bullseye name={profile.name} />
        <p className={styles.lede}>{lede}</p>
        <p className={styles.more}>
          {rest.join(" ")}{" "}
          {profile.readOn.map((part) =>
            typeof part === "string" ? (
              part
            ) : (
              <RouterLink key={part.href} to={part.href}>
                {part.label}
              </RouterLink>
            ),
          )}
        </p>
        <ContactCta className={styles.actions} />
      </header>

      {/* The order the owner agreed on 2026-11-12 (spec section 6.5, item 5). */}
      <ProjectCards invite={projectsInvite} cards={projectCards} />

      <ClaudeTeaser teaser={claudeTeaser} />

      <CareerStrip blocks={careerBlocks} pageSuiteRoles={pageSuiteRoles} />

      <Testimonials testimonials={testimonials} />

      <section className={styles.closing} aria-labelledby={closingHeadingId}>
        <h2 id={closingHeadingId} className={styles.closingHeading}>
          {closingContact.heading}
        </h2>
        <p className={styles.closingText}>{closingContact.text}</p>
        <ContactCta />
      </section>
    </main>
  );
}
