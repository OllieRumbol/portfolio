import { useEffect, useRef, useState, type FocusEvent } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { MenuButton } from "@/components/site/MenuButton";
import { PhoneMenu } from "@/components/site/PhoneMenu";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { profile } from "@/content/profile";
import { contactLabel, linkedIn, pageLinks } from "@/content/site";
import styles from "@/components/site/TopBar.module.css";

const menuId = "site-menu";

// The width at which the menu button shows. It must match the 640 px media queries in
// TopBar.module.css, MenuButton.module.css and PhoneMenu.module.css.
const phoneWidth = "(max-width: 640px)";

// The bar at the top of every page. NavLink marks the current page with aria-current.
// At 640 px and below, the page links move into a menu that drops from under the bar
// (docs/design/mockups/phone-menu.html).
export function TopBar() {
  const { pathname } = useLocation();
  const menuButton = useRef<HTMLButtonElement>(null);

  // The menu is open only on the page where it was opened, so any change of page closes
  // it, the Back button included. It is forgotten then, so it does not open again when the
  // reader comes back to that page.
  const [openOn, setOpenOn] = useState<string | null>(null);
  if (openOn !== null && openOn !== pathname) {
    setOpenOn(null);
  }
  const menuOpen = openOn === pathname;

  function closeMenu() {
    setOpenOn(null);
  }

  // The chosen menu item becomes inert as the menu closes, so focus goes back to the button
  // instead of being lost.
  function closeMenuToButton() {
    setOpenOn(null);
    menuButton.current?.focus();
  }

  function toggleMenu() {
    setOpenOn(menuOpen ? null : pathname);
  }

  // Tab past the last menu item closes the menu, so focus never sits on a link hidden
  // under the panel. A tap that leaves focus nowhere does not count: the scrim handles it.
  function closeWhenFocusLeaves(event: FocusEvent<HTMLElement>) {
    const next = event.relatedTarget;
    if (next instanceof Node && !event.currentTarget.contains(next)) {
      closeMenu();
    }
  }

  // Escape closes the menu and puts focus back on its button.
  useEffect(() => {
    if (!menuOpen) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpenOn(null);
      menuButton.current?.focus();
    }

    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  // When the window grows past the phone width, as when a phone turns sideways, the bar's
  // own links show again and the menu closes. It does not open again when the window
  // narrows.
  useEffect(() => {
    if (!menuOpen) return;

    const phone = matchMedia(phoneWidth);
    function closeWhenWider() {
      if (!phone.matches) setOpenOn(null);
    }

    phone.addEventListener("change", closeWhenWider);
    return () => phone.removeEventListener("change", closeWhenWider);
  }, [menuOpen]);

  return (
    <>
      <header
        className={styles.bar}
        data-print="hide"
        onBlur={closeWhenFocusLeaves}
      >
        <nav className={`wrap ${styles.nav}`} aria-label="Main">
          <Link className={styles.brand} to="/">
            <span className={styles.mark} aria-hidden="true">
              OB
            </span>
            {profile.name}
          </Link>
          <div className={styles.links}>
            {pageLinks.map((page) => (
              // The hidden bold copy of the label keeps each link at its bold width, so
              // the links do not move when the current page changes.
              <NavLink key={page.href} to={page.href} data-label={page.label}>
                <span>{page.label}</span>
              </NavLink>
            ))}
          </div>
          <ThemeToggle />
          <MenuButton
            ref={menuButton}
            open={menuOpen}
            controls={menuId}
            onClick={toggleMenu}
          />
          <a
            className={styles.contact}
            href={linkedIn.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={contactLabel}
          >
            {/* Below 900 px only "LinkedIn" shows. The label keeps the whole action. The
                space keeps the text the same as the label, for speech input (WCAG 2.5.3);
                the flex layout drops it, so the margin makes the gap. */}
            <span className={styles.long}>Message me on </span>
            {linkedIn.label}
          </a>
        </nav>
        <PhoneMenu id={menuId} open={menuOpen} onClose={closeMenuToButton} />
      </header>
      {/* Outside the header: its blur would hold a fixed element inside the bar. A tap on the
          faded page closes the menu. Keyboard readers close it with Escape or the button. */}
      <div
        className={styles.scrim}
        data-open={menuOpen}
        data-print="hide"
        aria-hidden="true"
        onClick={closeMenu}
      />
    </>
  );
}
