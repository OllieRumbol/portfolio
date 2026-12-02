import { Link, NavLink } from "react-router";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { profile } from "@/content/profile";
import { contactLabel, linkedIn, pageLinks } from "@/content/site";
import styles from "@/components/site/TopBar.module.css";

// The bar at the top of every page. NavLink marks the current page with aria-current.
export function TopBar() {
  return (
    <header className={styles.bar} data-print="hide">
      <nav className={`wrap ${styles.nav}`} aria-label="Main">
        <Link className={styles.brand} to="/">
          <span className={styles.mark} aria-hidden="true">
            OB
          </span>
          {profile.name}
        </Link>
        <div className={styles.links}>
          {pageLinks.map((page) => (
            <NavLink key={page.href} to={page.href}>
              {page.label}
            </NavLink>
          ))}
        </div>
        <ThemeToggle />
        <a
          className={styles.contact}
          href={linkedIn.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={contactLabel}
        >
          {/* Below 900 px only "LinkedIn" shows. The label keeps the whole action. */}
          <span className={styles.long}>Message me on</span>
          {linkedIn.label}
        </a>
      </nav>
    </header>
  );
}
