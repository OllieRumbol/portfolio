import { type RouteConfig, index, route } from "@react-router/dev/routes";

// Every route, in one place (plan section 3.1).
export default [
  index("pages/home/HomePage.tsx"),
  route("experience", "pages/experience/ExperiencePage.tsx"),
  route("projects", "pages/projects/ProjectsPage.tsx"),
  route("claude", "pages/claude/ClaudePage.tsx"),
  // Any other address, including the /404 page the build copies to 404.html.
  route("*", "pages/not-found/NotFoundPage.tsx"),
] satisfies RouteConfig;
