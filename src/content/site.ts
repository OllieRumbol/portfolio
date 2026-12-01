// Site-wide content: each page's title and description (plan section 3.4).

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

// T5 test: a type error, so the checks job fails. This pull request is closed, not merged.
export const brokenOnPurpose: number = "not a number";
