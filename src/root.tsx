import type { ReactNode } from "react";
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import "@fontsource/geist/400.css";
import "@fontsource/geist/500.css";
import "@fontsource/geist/600.css";
import "@fontsource/geist/700.css";
import "@fontsource/geist-mono/400.css";
import "@fontsource/geist-mono/500.css";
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
