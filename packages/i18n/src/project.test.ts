import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const packageDir = join(import.meta.dir, "..");
const settings = JSON.parse(readFileSync(join(packageDir, "project.inlang/settings.json"), "utf8"));
const manifest = JSON.parse(readFileSync(join(packageDir, "package.json"), "utf8"));

describe("the inlang project", () => {
  // inlang fetches an http module on every compile and runs it in-process; a local
  // module is a lockfile-pinned file on disk instead.
  test("loads every plugin from an exactly pinned installed package, never a URL", () => {
    expect(settings.modules.length).toBeGreaterThan(0);
    for (const module of settings.modules as string[]) {
      expect(module).not.toMatch(/^[a-z]+:/i);
      const name = /^\.\/node_modules\/((?:@[^/]+\/)?[^/]+)\//.exec(module)?.[1];
      expect(name).toBeDefined();
      expect(manifest.devDependencies[name!]).toMatch(/^\d+\.\d+\.\d+$/);
      expect(existsSync(join(packageDir, module))).toBe(true);
    }
  });
});

describe("the committed compiled output", () => {
  // codegen runs on every root typecheck and test, from any checkout path.
  test("does not record where the package was compiled", () => {
    const outdir = join(packageDir, "src/paraglide");
    const files = readdirSync(outdir, { recursive: true, withFileTypes: true }).filter((entry) =>
      entry.isFile(),
    );
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const path = join(file.parentPath, file.name);
      expect({ path, recordsCheckout: readFileSync(path, "utf8").includes(packageDir) }).toEqual({
        path,
        recordsCheckout: false,
      });
    }
  });
});

describe("the pt catalogue", () => {
  // `pt` is European Portuguese, but CLDR's `pt` plural rules are Brazilian: zero
  // selects `one` ("0 competição"). Selecting on the raw count (`count=1` and
  // `count=*`) gives pt-PT's rule, where only exactly 1 is singular (ADR-0009).
  test("never selects on CLDR plural categories", () => {
    const catalogue = readFileSync(join(packageDir, "messages/pt.json"), "utf8");
    expect(catalogue).not.toMatch(/:\s*plural/);
  });

  test("renders zero as plural and one as singular", async () => {
    const { m } = await import("./index.js");
    const competitions = (count: number): string =>
      m["competition.count"]({ count }, { locale: "pt" });
    expect(competitions(0)).toBe("0 competições");
    expect(competitions(1)).toBe("1 competição");
    expect(competitions(2)).toBe("2 competições");
  });
});
