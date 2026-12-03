import { pages } from "@/content/site";
import { pageMeta } from "@/lib/pageMeta";

export const meta = () => pageMeta(pages.experience);

export default function ExperiencePage() {
  return (
    <main className="wrap">
      <h1>Experience</h1>
      <p>[PLACEHOLDER: Experience page content]</p>
    </main>
  );
}
