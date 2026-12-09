import { Link, useHref, useLocation } from "react-router";
import { notFoundPage, pages } from "@/content/site";
import { useHydrated } from "@/hooks/useHydrated";
import { pageMeta } from "@/lib/pageMeta";
import { MissedTarget } from "@/pages/not-found/MissedTarget";
import styles from "@/pages/not-found/NotFoundPage.module.css";

export const meta = () => pageMeta(pages.notFound);

// The catch-all route. The build renders it at /404 and copies it to 404.html, which
// GitHub Pages serves for any unknown address (plan section 3.5, "Unknown addresses").
// The pre-rendered page cannot know the address, so it shows the address only after it
// hydrates. Before that, it matches its HTML.
export default function NotFoundPage() {
  const hydrated = useHydrated();
  const { pathname } = useLocation();
  // The address as the browser sends it, percent-encoded, with the /portfolio/ basename.
  const address = useHref(pathname);
  const { heading, missed, noPageAt, thisAddress, reason, home, more } =
    notFoundPage;

  return (
    <main className={`wrap ${styles.page}`}>
      <MissedTarget />
      <h1 className={styles.heading}>{heading}</h1>
      <p className={styles.lede}>
        {missed} {noPageAt}{" "}
        {hydrated ? (
          <code className={styles.address}>{address}</code>
        ) : (
          thisAddress
        )}
        . {reason}
      </p>
      <div className={styles.actions}>
        <Link className={styles.home} to="/">
          {home}
        </Link>
      </div>

      <p className={styles.more}>{more}</p>
      <ul className={styles.pages}>
        {notFoundPage.pages.map((page) => (
          <li key={page.href}>
            <Link to={page.href}>
              {/* The space keeps the label and its text apart in the link's name. A grid
                  ignores it. */}
              <b>{page.label}</b> <span>{page.text}</span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
