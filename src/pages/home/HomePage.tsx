import { Link as RouterLink } from "react-router";
import { ClosingContact } from "@/components/site/ClosingContact";
import { ContactCta } from "@/components/site/ContactCta";
import { claudeTeaser } from "@/content/claude";
import { careerBlocks, pageSuiteRoles } from "@/content/experience";
import { profile } from "@/content/profile";
import { projectCards, projectsInvite } from "@/content/projects";
import { pages } from "@/content/site";
import { testimonials } from "@/content/testimonials";
import { pageMeta } from "@/lib/pageMeta";
import { Bullseye } from "@/pages/home/Bullseye";
import { CareerStrip } from "@/pages/home/CareerStrip";
import { ClaudeTeaser } from "@/pages/home/ClaudeTeaser";
import { ProjectCards } from "@/pages/home/ProjectCards";
import { Testimonials } from "@/pages/home/Testimonials";
import styles from "@/pages/home/HomePage.module.css";

export const meta = () => pageMeta(pages.home);

export default function HomePage() {
  const [lede, ...rest] = profile.summary;

  return (
    <main className="wrap">
      {/* The introduction (spec sections 6.1.1 and 6.5, item 5). The owner chose this layout
          on 2027-01-02: option F in docs/design/mockups/hero-phone-options.html. */}
      <header className={styles.hero}>
        <Bullseye name={profile.name} />
        <p className={styles.lede}>{lede}</p>
        <ContactCta className={styles.actions} />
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
      </header>

      {/* The order the owner agreed on 2026-11-12 (spec section 6.5, item 5). */}
      <ProjectCards invite={projectsInvite} cards={projectCards} />

      <ClaudeTeaser teaser={claudeTeaser} />

      <CareerStrip blocks={careerBlocks} pageSuiteRoles={pageSuiteRoles} />

      <Testimonials testimonials={testimonials} />

      <ClosingContact />
    </main>
  );
}
