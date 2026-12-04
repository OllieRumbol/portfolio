import { Link as RouterLink } from "react-router";
import { ContactCta } from "@/components/site/ContactCta";
import { Chip } from "@/components/ui/Chip";
import { careerBlocks, pageSuiteRoles } from "@/content/experience";
import { profile } from "@/content/profile";
import { projectCards, projectsInvite } from "@/content/projects";
import { pages } from "@/content/site";
import { pageMeta } from "@/lib/pageMeta";
import { Bullseye } from "@/pages/home/Bullseye";
import { CareerStrip } from "@/pages/home/CareerStrip";
import { ProjectCards } from "@/pages/home/ProjectCards";
import styles from "@/pages/home/HomePage.module.css";

export const meta = () => pageMeta(pages.home);

// The place the owner works now, for the line above his name.
const current = careerBlocks.find((block) => block.end === "now");

export default function HomePage() {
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

      <ProjectCards invite={projectsInvite} cards={projectCards} />

      <CareerStrip blocks={careerBlocks} pageSuiteRoles={pageSuiteRoles} />
    </main>
  );
}
