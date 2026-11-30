import { cp, rename, rm } from "node:fs/promises";
import { join } from "node:path";
import type { Config } from "@react-router/dev/config";

export default {
  // Keeps the app in src/, as the owner's React rules set out (plan section 2).
  appDirectory: "src",
  // The site is served under this path on GitHub Pages (plan section 2).
  basename: "/portfolio/",
  // GitHub Pages has no server, so every page is built ahead of time (plan section 1.1).
  ssr: false,
  prerender: ["/", "/experience", "/projects", "/claude", "/404"],

  // Puts the pages where GitHub Pages serves them. See docs/adr/0001.
  async buildEnd({ reactRouterConfig }) {
    const client = join(reactRouterConfig.buildDirectory, "client");

    // React Router writes each page under the basename, for example
    // client/portfolio/experience/index.html. Vite writes the scripts to client/assets.
    // GitHub Pages serves the client folder itself at /portfolio/, so the pages move up.
    // The home page replaces the SPA fallback that React Router writes to client/index.html.
    const pages = join(client, reactRouterConfig.basename);
    if (pages === client) {
      // With basename "/", the rm below would delete the whole build.
      throw new Error(
        "buildEnd expects a basename such as /portfolio/, not /.",
      );
    }
    await cp(pages, client, { recursive: true, force: true });
    await rm(pages, { recursive: true });

    // GitHub Pages serves 404.html for an unknown address (plan section 3.5).
    await rename(join(client, "404", "index.html"), join(client, "404.html"));
    await rm(join(client, "404"), { recursive: true });
  },
} satisfies Config;
