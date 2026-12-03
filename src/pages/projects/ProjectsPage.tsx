import { pages } from "@/content/site";
import { pageMeta } from "@/lib/pageMeta";

export const meta = () => pageMeta(pages.projects);

export default function ProjectsPage() {
  return (
    <main className="wrap">
      <h1>Projects</h1>
      <p>[PLACEHOLDER: Projects page content]</p>
    </main>
  );
}
