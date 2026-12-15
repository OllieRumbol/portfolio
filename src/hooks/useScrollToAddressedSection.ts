import { useEffect, useState } from "react";
import { useHydrated } from "@/hooks/useHydrated";

// Scrolls once more to the section the address names, such as #axa, after the page
// hydrates. Before the script runs, every year and role shows, so the browser scrolls to
// the section with all of them open. When they collapse to one, the section moves up and
// the reader is left far below it.
//
// It acts only on a page that was pre-rendered. After a link inside the site, the router
// scrolls to the section itself, and Back restores the reader's own position.
export function useScrollToAddressedSection() {
  const hydrated = useHydrated();
  const [prerendered] = useState(!hydrated);

  useEffect(() => {
    if (!prerendered || !hydrated) return;
    // Not decoded: every section id is plain letters, and decoding a broken address, such as
    // #100%, throws and takes the page down.
    const id = window.location.hash.slice(1);
    if (!id) return;
    const section = document.getElementById(id);
    if (!section) return;

    // Instant, because this corrects where the browser put the reader; it is not a move.
    section.scrollIntoView({ behavior: "instant" });

    // html has scroll-behavior: smooth, so the browser's own scroll to the section is
    // smooth. On a busy device it is still running here, and its next step moves the page
    // again. Scrolling once more on the next frame puts the section in its place.
    const frame = requestAnimationFrame(() => {
      section.scrollIntoView({ behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [prerendered, hydrated]);
}
