import type { Config } from "@react-router/dev/config";

export default {
  // Keeps the app in src/, as the owner's React rules set out (plan section 2).
  appDirectory: "src",
  // GitHub Pages has no server, so every page is built ahead of time (plan section 1.1).
  ssr: false,
} satisfies Config;
