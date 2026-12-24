import { isAbsolute, relative } from "node:path";
import type { PathName } from "./path-names.types.ts";

/** The names on the path of `filename` below `root`, the directory the linter runs in, so a report never depends on where the project is checked out. */
export function pathNames(filename: string, root: string): PathName[] {
  const names = relative(root, filename).split(/[\\/]/);
  const file: PathName = { name: names.at(-1) ?? "", messageId: "file" };
  if (names[0] === ".." || isAbsolute(relative(root, filename))) return [file];
  return [...names.slice(0, -1).map((name): PathName => ({ name, messageId: "directory" })), file];
}
