// Serves the built client the way a static host would: a file from dist/client when one
// matches, otherwise the prerendered SPA shell. `vite preview` cannot do this for Start in
// SPA mode, because it loads dist/server/server.js, which the build deletes (vite.config.ts).
import { fileURLToPath } from "node:url";

const client = fileURLToPath(new URL("./dist/client", import.meta.url));
const shell = Bun.file(`${client}/_shell.html`);

if (!(await shell.exists()))
  throw new Error("dist/client/_shell.html not found. Run `bun run build` first.");

const server = Bun.serve({
  port: Number(process.env.PORT ?? 4173),
  async fetch(request) {
    const path = decodeURIComponent(new URL(request.url).pathname);
    const file = Bun.file(`${client}${path}`);
    if (!path.includes("..") && path !== "/" && (await file.exists())) return new Response(file);
    return new Response(shell, { headers: { "Content-Type": "text/html; charset=utf-8" } });
  },
});

console.log(`Previewing dist/client at ${server.url}`);
