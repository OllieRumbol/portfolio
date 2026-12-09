import type { Link } from "@/types/content";

// Site-wide content: the site address, the LinkedIn and GitHub addresses, and each
// page's title and description (plan section 3.4, spec section 5.2).
export const siteAddress = "https://ollierumbol.github.io/portfolio/";

export const gitHub: Link = {
  label: "GitHub",
  href: "https://github.com/OllieRumbol",
};

// This site's own code. The owner chose the footer link and its text on 2026-12-08, when
// the Portfolio case study was removed (spec section 6.1.9, item 3).
export const siteSource: Link = {
  label: "Site source",
  href: "https://github.com/OllieRumbol/portfolio",
};

export const linkedIn: Link = {
  label: "LinkedIn",
  href: "https://www.linkedin.com/in/oliver-bourne-a17aa91a3/",
};

// The contact action on every page (spec section 6.1.9, item 1).
export const contactLabel = "Message me on LinkedIn";

// The last section of the home page and the Projects page, above the contact actions
// (.cta in d-modern-v3.html and projects-v3.html).
export const closingContact = {
  heading: "Want to talk?",
  text: "LinkedIn is the best place to reach me.",
};

// The pages in the top bar, at their real addresses under the basename.
export const pageLinks: Link[] = [
  { label: "Experience", href: "/experience/" },
  { label: "Projects", href: "/projects/" },
  { label: "Claude", href: "/claude/" },
];

// The page for an unknown address (spec section 6.1.7, item 4), from .nf in
// not-found.html. The pre-rendered page cannot know the address the reader asked for, so
// it says "this address" until the page hydrates (plan section 3.5, "Unknown addresses").
export const notFoundPage = {
  heading: "Page not found",
  missed: "That one missed.",
  noPageAt: "There is no page at",
  thisAddress: "this address",
  reason: "It may be an old link, or a typo in the address.",
  home: "Go to the home page",
  more: "Or go straight to",
  // The pages in the top bar, in the same order, each with what it holds.
  pages: [
    {
      label: "Experience",
      href: "/experience/",
      text: "Where I have worked, and what I built there, year by year.",
    },
    {
      label: "Projects",
      href: "/projects/",
      text: "Three projects, the problem each one solves and how it is built.",
    },
    {
      label: "Claude",
      href: "/claude/",
      text: "How I build with Claude Code, and what it has produced.",
    },
  ],
};

export type PageText = { title: string; description: string };

export const pages = {
  home: {
    title: "Oliver Bourne",
    description: "[PLACEHOLDER: description of the home page]",
  },
  experience: {
    title: "Experience — Oliver Bourne",
    description: "[PLACEHOLDER: description of the Experience page]",
  },
  projects: {
    title: "Projects — Oliver Bourne",
    description: "[PLACEHOLDER: description of the Projects page]",
  },
  claude: {
    title: "Claude — Oliver Bourne",
    description: "[PLACEHOLDER: description of the Claude page]",
  },
  notFound: {
    title: "Page not found — Oliver Bourne",
    description: "[PLACEHOLDER: description of the not-found page]",
  },
} satisfies Record<string, PageText>;
