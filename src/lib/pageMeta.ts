import { siteAddress, type PageText } from "@/content/site";

// The head tags a route's `meta` export returns, so each page has its own title and
// description (spec section 6.1.7, item 1). A page with a preview also gets the Open Graph
// tags a shared link shows, with full addresses, because the site that reads them does not
// know this site's address (spec section 6.6, "search and sharing").
export function pageMeta({ title, description, preview }: PageText) {
  const tags = [{ title }, { name: "description", content: description }];
  if (!preview) {
    return tags;
  }

  const url = new URL(preview.path, siteAddress).href;
  const image = new URL(preview.image, siteAddress).href;
  return [
    ...tags,
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:image", content: image },
    { property: "og:url", content: url },
  ];
}
