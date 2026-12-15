// Serves build/client at /portfolio/ with GitHub Pages' rules, for Playwright (plan section 7.1).
// `vite preview` does not follow these rules:
//   1. A folder serves its index.html.
//   2. A folder address without its trailing slash redirects to the address with it.
//   3. An unknown address serves 404.html with status 404.
// Usage: node scripts/serve-pages.mjs [port]. The port defaults to 4173.

import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";

const root = join(import.meta.dirname, "..", "build", "client");
const base = "/portfolio/";
const port = Number(process.argv[2] ?? 4173);

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".txt": "text/plain; charset=utf-8",
};

// Returns the file's stats, or null when it does not exist.
async function find(path) {
  try {
    return await stat(path);
  } catch {
    return null;
  }
}

async function send(response, status, path) {
  const body = await readFile(path);
  const type = contentTypes[extname(path)] ?? "application/octet-stream";
  response.writeHead(status, { "Content-Type": type });
  response.end(body);
}

async function notFound(response) {
  await send(response, 404, join(root, "404.html"));
}

// Returns the decoded path of the address, or null when it cannot be decoded.
function decode(rawPath) {
  try {
    return decodeURIComponent(rawPath);
  } catch {
    return null;
  }
}

// Redirects to the folder address with its trailing slash. The query stays, as on GitHub Pages.
function redirectToFolder(response, url) {
  response.writeHead(301, { Location: `${url.pathname}/${url.search}` });
  response.end();
}

async function handle(request, response) {
  const url = new URL(request.url, "http://localhost");
  const pathname = decode(url.pathname);
  if (pathname === null) {
    await notFound(response);
    return;
  }

  if (pathname === base.slice(0, -1)) {
    redirectToFolder(response, url);
    return;
  }
  if (!pathname.startsWith(base)) {
    await notFound(response);
    return;
  }

  // Keep the file inside build/client, whatever the address says.
  const path = normalize(join(root, pathname.slice(base.length)));
  if (path !== root && !path.startsWith(root + sep)) {
    await notFound(response);
    return;
  }

  const found = await find(path);
  if (found?.isFile()) {
    await send(response, 200, path);
    return;
  }
  if (found?.isDirectory()) {
    if (!pathname.endsWith("/")) {
      redirectToFolder(response, url);
      return;
    }
    const index = join(path, "index.html");
    if ((await find(index))?.isFile()) {
      await send(response, 200, index);
      return;
    }
  }
  await notFound(response);
}

// An error answers 500 and keeps the server running, so one failing test shows the cause
// and the tests after it still run.
const server = createServer(async (request, response) => {
  try {
    await handle(request, response);
  } catch (error) {
    console.error(error);
    response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    response.end(String(error));
  }
});

server.listen(port, () => {
  console.log(`Serving build/client at http://localhost:${port}${base}`);
});
