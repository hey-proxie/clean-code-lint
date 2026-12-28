import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, it } from "node:test";

import { oldestNodeOf, oldestVersionIn } from "./node-version.ts";

/** What `oldestNodeOf` reads in `packages/app` of a project whose root `package.json` is `manifest`. */
function oldestIn(manifest: string): string | null {
  const project = mkdtempSync(path.join(tmpdir(), "node-version-"));
  try {
    return oldestNodeOf(nestedPackage(project, manifest));
  } finally {
    rmSync(project, { recursive: true, force: true });
  }
}

/** Writes `manifest` as the `package.json` of `project`, and makes `packages/app` in it. */
function nestedPackage(project: string, manifest: string): string {
  writeFileSync(path.join(project, "package.json"), manifest);
  const nested = path.join(project, "packages", "app");
  mkdirSync(nested, { recursive: true });
  return nested;
}

describe("the oldest Node version a project supports", () => {
  it("is the lowest version its range allows", () => {
    const cases = { ">=24": "24.0.0", "24.x": "24.0.0", "^22.18 || >=24": "22.18.0", ">=24.21.0 <27": "24.21.0", "*": "0.0.0", "<26": "0.0.0" };
    for (const [range, oldest] of Object.entries(cases)) assert.equal(oldestVersionIn(range), oldest, range);
  });

  it("is unknown when the value is not a range", () => {
    for (const value of ["twenty", undefined, 24, null]) assert.equal(oldestVersionIn(value), null, String(value));
  });

  it("comes from the nearest package.json, and is unknown when that has no engines.node", () => {
    assert.equal(oldestIn('{ "engines": { "node": ">=24" } }'), "24.0.0");
    for (const manifest of ["{}", '{ "engines": null }', '{ "engines": { "npm": ">=10" } }', "null"]) assert.equal(oldestIn(manifest), null, manifest);
  });
});
