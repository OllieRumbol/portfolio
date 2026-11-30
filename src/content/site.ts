// Site-wide content: the address and each page's title and description (plan section 3.4).

// Link-preview tags need full addresses (plan section 2).
export const siteAddress = "https://ollierumbol.github.io/portfolio/";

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
