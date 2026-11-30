import { pages } from "../src/content/site.ts";

// The four pages, each at its own address (plan section 3.5, "Page addresses").
// The address is relative to /portfolio/.
export const sitePages = [
  { address: "", heading: "Oliver Bourne", text: pages.home },
  { address: "experience/", heading: "Experience", text: pages.experience },
  { address: "projects/", heading: "Projects", text: pages.projects },
  { address: "claude/", heading: "Claude", text: pages.claude },
];

// Every page and an unknown address, which serves 404.html.
export const everyAddress = [
  ...sitePages.map((page) => page.address),
  "no-such-page",
];
