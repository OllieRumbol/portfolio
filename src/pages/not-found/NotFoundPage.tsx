import { Link } from "react-router";
import { pages } from "@/content/site";
import { pageMeta } from "@/lib/pageMeta";

export const meta = () => pageMeta(pages.notFound);

// The catch-all route. The build renders it at /404 and copies it to 404.html, which
// GitHub Pages serves for any unknown address (plan section 3.5, "Unknown addresses").
// It must not render the address, or the page would not match its HTML when it hydrates.
export default function NotFoundPage() {
  return (
    <main className="wrap">
      <h1>Page not found</h1>
      <p>[PLACEHOLDER: not-found page content]</p>
      <Link to="/">Go to the home page</Link>
    </main>
  );
}
