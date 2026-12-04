// How the owner works with Claude (spec section 6.1.6). T12 adds the home page teaser, from
// the .split section of d-modern-v3.html. T17 adds the Claude page's content here.
import type { ClaudeTeaserContent } from "@/types/content";

export const claudeTeaser: ClaudeTeaserContent = {
  kicker: "How I work with Claude",
  heading: "Agreed in writing before any code",
  about:
    "Every project follows the same five steps. Nothing starts until the step before it is approved, and what goes wrong changes the setup for the next project.",
  steps: [
    {
      name: "Specification",
      note: "What we are building, and why. Agreed before any design.",
    },
    { name: "Plan", note: "How we build it, and why that way." },
    { name: "Tasks", note: "Small steps. One task, one pull request." },
    {
      name: "Review",
      note: "Independent reviews that never see the working conversation.",
    },
    {
      name: "Retrospective",
      note: "What went wrong changes the setup for the next project.",
    },
  ],
  prompt: "Hover over a step, or tap it, to see what it decides.",
  more: { label: "Read the decisions and the reasons", href: "/claude/" },
  // Draughts Game Function pull request #34, checked on GitHub on 2026-12-04. Its title
  // is the real one, with the task id that d-modern-v3.html leaves out.
  pullRequest: {
    repository: "DraughtsGameFunction",
    number: 34,
    title: "T16: Add ComputerPlayer and the search settings",
    branch: "task/t16-computer-player",
    commits: [
      {
        message: "Add ComputerPlayer and the search settings (T16)",
        note: "The task, built to its agreed criteria",
      },
      {
        message: "Fix the T16 review findings",
        note: "Independent reviews, then one round of fixes",
      },
      {
        message: "Tick T16",
        note: "Ticked only when every criterion is true",
      },
    ],
    footnote:
      "A real pull request from my Draughts Game function. One task, one pull request.",
    label: "A real pull request from the Draughts Game function",
  },
};
