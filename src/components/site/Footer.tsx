import { profile } from "@/content/profile";
import { contactLabel, gitHub, linkedIn, siteSource } from "@/content/site";
import styles from "@/components/site/Footer.module.css";

// The footer of every page. The owner chose its content on 2026-12-02: the name and job
// title, and the two contact links. The link to this site's code was added on 2026-12-08
// (spec section 6.1.9, items 1 and 3).
export function Footer() {
  return (
    <div className="wrap">
      <footer className={styles.footer}>
        <span>
          {profile.name}, {profile.jobTitle}
        </span>
        <span className={styles.links}>
          <a href={linkedIn.href} target="_blank" rel="noopener noreferrer">
            {contactLabel}
          </a>
          <a href={gitHub.href} target="_blank" rel="noopener noreferrer">
            {gitHub.label}
          </a>
          <a href={siteSource.href} target="_blank" rel="noopener noreferrer">
            {siteSource.label}
          </a>
        </span>
      </footer>
    </div>
  );
}
