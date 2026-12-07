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
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    // Instant, because this corrects where the browser put the reader; it is not a move.
    document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
  }, [prerendered, hydrated]);
}
