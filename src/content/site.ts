import type { Link } from "@/types/content";

// Site-wide content: the site address, the LinkedIn and GitHub addresses, and each
// page's title and description (plan section 3.4, spec section 5.2).
export const siteAddress = "https://ollierumbol.github.io/portfolio/";

export const gitHub: Link = {
  label: "GitHub",
  href: "https://github.com/OllieRumbol",
};

export const linkedIn: Link = {
  label: "LinkedIn",
  href: "https://www.linkedin.com/in/oliver-bourne-a17aa91a3/",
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
