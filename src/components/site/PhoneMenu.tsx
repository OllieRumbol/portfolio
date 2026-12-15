import { NavLink } from "react-router";
import { contactLabel, linkedIn, pageLinks } from "@/content/site";
import styles from "@/components/site/PhoneMenu.module.css";

type PhoneMenuProps = {
  id: string;
  open: boolean;
  onClose: () => void;
};

// The panel that drops from under the top bar at 640 px and below, with the page links
// and the contact action (docs/design/mockups/phone-menu.html). A tap on a link closes it.
export function PhoneMenu({ id, open, onClose }: PhoneMenuProps) {
  return (
    // Inert while closed, so Tab and screen readers skip it.
    <nav
      id={id}
      className={styles.menu}
      data-open={open}
      aria-label="Menu"
      inert={!open}
    >
      <ul>
        {pageLinks.map((page) => (
          <li key={page.href}>
            <NavLink to={page.href} onClick={onClose}>
              <span className={styles.dot} aria-hidden="true" />
              {page.label}
              <svg
                className={styles.arrow}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </NavLink>
          </li>
        ))}
      </ul>
      <a
        className={styles.contact}
        href={linkedIn.href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClose}
      >
        {contactLabel}
      </a>
    </nav>
  );
}
