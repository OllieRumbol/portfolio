import { pages } from "@/content/site";
import { pageMeta } from "@/lib/pageMeta";

export const meta = () => pageMeta(pages.claude);

export default function ClaudePage() {
  return (
    <main className="wrap">
      <h1>Claude</h1>
      <p>[PLACEHOLDER: Claude page content]</p>
    </main>
  );
}
