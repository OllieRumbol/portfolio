import type { Link } from "@/types/content";

// The owner's name, job title and summary (plan section 3.4, spec sections 6.1.1 and 6.1.2).
// The summary is a draft for the owner to approve. Its first sentence is the approved
// mock-up's wording, and the home page shows it large, under the name. The owner chose
// this layout on 2026-12-03, option B in docs/design/mockups/title-summary-options.html.
export const profile = {
  name: "Oliver Bourne",
  jobTitle: "Full Stack Developer",
  summary: [
    "I build business systems with .NET, React and Azure, in small teams, from the database to the pipeline.",
    "I work across the full stack, from the first requirement to the release.",
    "I plan and build with Claude, and each step is agreed in writing before any code.",
  ],
  // The last sentence of the summary leads to the other pages. Its links are internal.
  readOn: [
    "Read about my ",
    { label: "experience", href: "/experience/" },
    ", my ",
    { label: "projects", href: "/projects/" },
    " and how I work with ",
    { label: "Claude", href: "/claude/" },
    ".",
  ] satisfies (string | Link)[],
};
