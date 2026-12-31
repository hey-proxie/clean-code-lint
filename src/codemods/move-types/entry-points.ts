/** Finds the files a package is used through. What they export is read outside the project, where no type check can see that it is gone. */
import path from "node:path";

import type { Project } from "../project.ts";

const ENTRY_FIELDS = ["exports", "main", "module", "types", "typings"];

/**
 * Whether other packages may import `file`: the `package.json` above it names it, or names a file whose source is not found.
 * @param project the project it is in
 * @param file its path
 */
export function isEntryPoint(project: Project, file: string): boolean {
  const manifest = manifestAbove(project, path.dirname(file));
  if (manifest === undefined) return false;
  const directory = path.dirname(manifest);
  const sources = project.files().map((each) => sourceName(directory, each));
  const entries = entriesOf(project.text(manifest) ?? "{}");
  return entries.some((entry) => names(entry, sourceName(directory, file)) || sources.every((source) => !names(entry, source)));
}

function manifestAbove(project: Project, directory: string): string | undefined {
  const manifest = path.join(directory, "package.json");
  if (project.text(manifest) !== undefined) return manifest;
  return directory === path.dirname(directory) ? undefined : manifestAbove(project, path.dirname(directory));
}

/**
 * The name of the source of each file a `package.json` offers, with `*` where it offers many.
 * @param manifest the text of the `package.json`
 */
function entriesOf(manifest: string): string[] {
  const fields = JSON.parse(manifest) as Record<string, unknown>;
  const files = ENTRY_FIELDS.flatMap((field) => textsIn(fields[field]));
  return files.filter((file) => !/\.(?:json|css)$/.test(file)).map((file) => withoutPlace(file));
}

function names(entry: string, source: string): boolean {
  const [start, end] = entry.split("*", 2);
  return end === undefined ? source === start : source.startsWith(start) && source.endsWith(end);
}

function textsIn(value: unknown): string[] {
  if (typeof value === "string") return [value];
  return typeof value === "object" && value !== null ? Object.values(value).flatMap((part) => textsIn(part)) : [];
}

function sourceName(directory: string, file: string): string {
  return withoutPlace(path.relative(directory, file).replaceAll("\\", "/"));
}

/**
 * `lines/read` for both `./dist/lines/read.d.mts` and `src/lines/read.ts`: a build changes the directory and the ending.
 * @param file a path from the package's directory
 */
function withoutPlace(file: string): string {
  return file.replace(/^\.\//, "").replace(/^(?:dist|lib|build|out|src)\//, "").replace(/(?:\.d)?\.[cm]?[jt]sx?$/, "");
}
