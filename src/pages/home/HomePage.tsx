import { pages } from "@/content/site";
import { pageMeta } from "@/lib/pageMeta";

export const meta = () => pageMeta(pages.home);

export default function HomePage() {
  return (
    <main>
      <h1>Oliver Bourne</h1>
      <p>[PLACEHOLDER: home page content]</p>
    </main>
  );
}
