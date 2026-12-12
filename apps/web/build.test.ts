import { beforeAll, describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { THEME_INIT_SCRIPT } from "./src/lib/themeInitScript";

// Runs the real `vite build` once and checks its output: SPA mode (ADR-0010) must leave
// a client bundle only, with the theme script already in the prerendered shell.
const root = fileURLToPath(new URL(".", import.meta.url));
const dist = `${root}dist`;

describe("vite build", () => {
  beforeAll(() => {
    rmSync(dist, { recursive: true, force: true });
    const build = Bun.spawnSync(["bun", "x", "vite", "build"], {
      cwd: root,
      stderr: "pipe",
      stdout: "pipe",
    });
    if (build.exitCode !== 0)
      throw new Error(`vite build failed:\n${build.stdout.toString()}\n${build.stderr.toString()}`);
  }, 120_000);

  test("emits only dist/client, with no server output", () => {
    expect(readdirSync(dist)).toEqual(["client"]);
  });

  test("prerenders the shell with the theme script in <head>", () => {
    const shell = `${dist}/client/_shell.html`;
    expect(existsSync(shell)).toBe(true);
    const head = readFileSync(shell, "utf8").split("</head>")[0];
    expect(head).toContain(THEME_INIT_SCRIPT);
  });
});
