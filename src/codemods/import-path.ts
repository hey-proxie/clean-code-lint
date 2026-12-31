/** Writes the path of an import the way the file it goes in writes its others. */
import path from "node:path";

const RELATIVE_IMPORT = /\bfrom\s+(["'])\.{1,2}\/[^"']*?(\.[cm]?[jt]s)?["']/;

/**
 * The path from `file` to `target`, in quotes. A file with no import of its own project gets double quotes and `.ts`.
 * @param file the path of the file the import goes in
 * @param text its text, whose first import of its own project shows the quotes and the ending
 * @param target the path of the TypeScript file to import
 */
export function importPath(file: string, text: string, target: string): string {
  const [, quote = '"', ending = ""] = RELATIVE_IMPORT.exec(text) ?? [undefined, '"', ".ts"];
  const relative = path.relative(path.dirname(file), target).replaceAll("\\", "/").replace(/\.[cm]?ts$/, "");
  return `${quote}${relative.startsWith(".") ? "" : "./"}${relative}${ending}${quote}`;
}
