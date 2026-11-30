import type { PageText } from "@/content/site";

// The head tags a route's `meta` export returns, so each page has its own title and
// description (spec section 6.1.7, item 1).
export function pageMeta({ title, description }: PageText) {
  return [{ title }, { name: "description", content: description }];
}
