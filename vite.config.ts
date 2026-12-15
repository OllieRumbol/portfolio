/// <reference types="vitest/config" />
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import { reactRouter } from "@react-router/dev/vite";
import { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";

// The month of the build, such as "2026-12". The pre-rendered pages end the career
// "now" in this month, and the browser's first render must use the same month, or the
// page would not match the HTML it hydrates (plan section 3.5, "Now" on the timelines).
const now = new Date();
const buildMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

export default defineConfig({
  define: {
    __BUILD_MONTH__: JSON.stringify(buildMonth),
  },
  // The address of the built scripts, styles and fonts, as on the JWT Validator site
  // (plan section 2). React Router's basename does not set it.
  base: "/portfolio/",
  // React Router's plugin handles React itself. The React Compiler runs through Babel,
  // as on the JWT Validator site.
  // Vitest sets VITEST. Without React Router's dev server, the hot-reload code that its
  // plugin adds to each page fails with "can't detect preamble", so tests run without it.
  plugins: [
    !process.env.VITEST && reactRouter(),
    babel({ presets: [reactCompilerPreset()] }),
  ],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    // Component tests sit beside their components.
    include: ["src/**/*.test.{ts,tsx}"],
    // Vitest replaces CSS with an empty string unless it is listed here. The contrast test
    // (test 10) reads the colours from tokens.css.
    css: { include: [/tokens\.css/] },
  },
});
