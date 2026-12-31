/** Makes a module export types it no longer holds, for those who import them from it. */
import ts from "typescript";

import { importPath } from "../import-path.ts";
import { edited } from "../text-edits.ts";

/**
 * The text of `source`, with an export of `names` from its types file after the last import.
 * @param source the module the types left
 * @param typesFile the path of the types file
 * @param names the types it exported
 */
export function exportedAgain(source: ts.SourceFile, typesFile: string, names: readonly string[]): string {
  if (names.length === 0) return source.text;
  const place = source.statements.findLast((statement) => ts.isImportDeclaration(statement))?.end ?? source.text.trimEnd().length;
  return edited(source.text, [{ start: place, end: place, text: `\n\nexport type { ${names.join(", ")} } from ${importPath(source.fileName, source.text, typesFile)};` }]);
}
