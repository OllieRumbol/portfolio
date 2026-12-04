import type { ReactNode } from "react";
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import "@fontsource/geist/400.css";
import "@fontsource/geist/500.css";
import "@fontsource/geist/600.css";
import "@fontsource/geist/700.css";
import "@fontsource/geist-mono/400.css";
import "@fontsource/geist-mono/500.css";
import geist400 from "@fontsource/geist/files/geist-latin-400-normal.woff2?url";
import geist500 from "@fontsource/geist/files/geist-latin-500-normal.woff2?url";
import geist600 from "@fontsource/geist/files/geist-latin-600-normal.woff2?url";
import geist700 from "@fontsource/geist/files/geist-latin-700-normal.woff2?url";
import geistMono400 from "@fontsource/geist-mono/files/geist-mono-latin-400-normal.woff2?url";
import geistMono500 from "@fontsource/geist-mono/files/geist-mono-latin-500-normal.woff2?url";
import "@/styles/tokens.css";
import "@/styles/base.css";
import { Footer } from "@/components/site/Footer";
import { TopBar } from "@/components/site/TopBar";
import { oldAddressScript } from "@/lib/oldAddressScript";
import { themeScript } from "@/lib/theme";

const base = import.meta.env.BASE_URL;

// The OB mark from the top bar. Browsers that cannot show the SVG use the PNG.
export const links = () => [
  {
    rel: "icon",
    href: `${base}favicon.png`,
    type: "image/png",
    sizes: "32x32",
  },
  { rel: "icon", href: `${base}favicon.svg`, type: "image/svg+xml" },
  // The browser finds a font only after it reads the styles, so the page could paint in
  // the fallback font first. When Geist then arrives, the text changes size and the page
  // below it moves (Lighthouse layout shift, test 13). A preload starts the Latin files
  // at once. A font preload needs crossOrigin, even from the same site.
  ...[geist400, geist500, geist600, geist700, geistMono400, geistMono500].map(
    (href) => ({
      rel: "preload",
      href,
      as: "font",
      type: "font/woff2",
      crossOrigin: "anonymous" as const,
    }),
  ),
];

// The HTML shell that every page shares.
export function Layout({ children }: { children: ReactNode }) {
  return (
    // The theme script sets data-theme on <html> before React loads, so React must not
    // report it as a difference from the pre-rendered page.
    <html lang="en-GB" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* Before the styles, so the page never paints in the other theme first. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* On every page, so React never has to add it in the browser, where it would not
            run. It acts only on the home page's address. */}
        <script dangerouslySetInnerHTML={{ __html: oldAddressScript }} />
        <Meta />
        <Links />
      </head>
      <body>
        <TopBar />
        {children}
        <Footer />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function Root() {
  return <Outlet />;
}
