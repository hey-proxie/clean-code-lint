/** Makes a module export types it no longer holds, for those who import them from it. */
import path from "node:path";

import ts from "typescript";

import { edited } from "../text-edits.ts";

const RELATIVE_IMPORT = /\bfrom\s+(["'])\.{1,2}\/[^"']*?(\.[cm]?[jt]s)?["']/;

/**
 * The text of `source`, with an export of `names` from its types file after the last import.
 * @param source the module the types left
 * @param typesFile the path of the types file
 * @param names the types it exported
 */
export function exportedAgain(source: ts.SourceFile, typesFile: string, names: readonly string[]): string {
  if (names.length === 0) return source.text;
  const place = source.statements.findLast((statement) => ts.isImportDeclaration(statement))?.end ?? source.text.trimEnd().length;
  return edited(source.text, [{ start: place, end: place, text: `\n\nexport type { ${names.join(", ")} } from ${specifierOf(source.text, typesFile)};` }]);
}

/**
 * The types file as `text` writes its other imports: with their quotes, and their ending.
 * @param text the text of the module
 * @param typesFile the path of the types file
 */
function specifierOf(text: string, typesFile: string): string {
  const [, quote = '"', ending = ""] = RELATIVE_IMPORT.exec(text) ?? [undefined, '"', ".ts"];
  return `${quote}./${path.basename(typesFile, ".ts")}${ending}${quote}`;
}
