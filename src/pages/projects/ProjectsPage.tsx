import { pages } from "@/content/site";
import { pageMeta } from "@/lib/pageMeta";

export const meta = () => pageMeta(pages.projects);

// The sections the Experience page's skill map links to. T15 replaces them with the real
// sections; the owner chose to add them on 2026-12-07, so the links work until then.
const sections = [
  { id: "jwt", name: "JWT Validator" },
  { id: "draughts", name: "Draughts Game" },
  { id: "picktime", name: "Picktime Automation" },
  { id: "portfolio", name: "Portfolio" },
  { id: "earlier", name: "Earlier projects" },
];

export default function ProjectsPage() {
  return (
    <main className="wrap">
      <h1>Projects</h1>
      <p>[PLACEHOLDER: Projects page content]</p>
      {sections.map((section) => (
        <section key={section.id} id={section.id}>
          <h2>{section.name}</h2>
          <p>{`[PLACEHOLDER: ${section.name}, T15]`}</p>
        </section>
      ))}
    </main>
  );
}
