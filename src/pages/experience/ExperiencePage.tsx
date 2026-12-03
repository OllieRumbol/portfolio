import { careerBlocks } from "@/content/experience";
import { pages } from "@/content/site";
import { pageMeta } from "@/lib/pageMeta";

export const meta = () => pageMeta(pages.experience);

// The newest place first, as in experience.html.
const newestFirst = [...careerBlocks].reverse();

export default function ExperiencePage() {
  return (
    <main className="wrap">
      <h1>Experience</h1>
      <p>[PLACEHOLDER: Experience page content]</p>
      {/* The home page's career strip links to these sections. T13 and T14 build them. */}
      {newestFirst.map((block) => (
        <section key={block.anchor} id={block.anchor}>
          <h2>{block.place}</h2>
          <p>{`[PLACEHOLDER: ${block.place} section, T13 and T14]`}</p>
        </section>
      ))}
    </main>
  );
}
