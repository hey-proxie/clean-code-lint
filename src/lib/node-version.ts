/**
 * The oldest Node version a project supports, read from `engines.node` in its `package.json`. That is where the code runs, which
 * can differ from the version that runs the linter, so `process.version` is not used.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { minVersion, validRange } from "semver";

import type { Manifest } from "./node-version.types.ts";

/** The oldest version `engines.node` allows in the `package.json` nearest to `directory`, or null when that file does not say. */
export function oldestNodeOf(directory: string): string | null {
  const manifestFile = nearestManifest(directory);
  if (manifestFile === null) return null;
  const manifest: Manifest | null = JSON.parse(readFileSync(manifestFile, "utf8"));
  return oldestVersionIn(manifest?.engines?.node);
}

/** The `package.json` in `directory`, or else in the nearest directory above it. */
function nearestManifest(directory: string): string | null {
  const manifestFile = path.join(directory, "package.json");
  if (existsSync(manifestFile)) return manifestFile;
  const parent = path.dirname(directory);
  return parent === directory ? null : nearestManifest(parent);
}

/** The oldest version the semver range `range` allows, or null when it is not a range. */
export function oldestVersionIn(range: unknown): string | null {
  if (typeof range !== "string" || validRange(range) === null) return null;
  return minVersion(range)?.version ?? null;
}
