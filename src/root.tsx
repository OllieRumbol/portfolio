import type { ReactNode } from "react";
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import { oldAddressScript } from "@/lib/oldAddressScript";

// The HTML shell that every page shares.
export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* On every page, so React never has to add it in the browser, where it would not
            run. It acts only on the home page's address. */}
        <script dangerouslySetInnerHTML={{ __html: oldAddressScript }} />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function Root() {
  return <Outlet />;
}
