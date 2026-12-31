/** Mends two faults "Move to file" can leave in imports: a name imported from the module it no longer is in, and an import dropped though `{ name }` still reads it. */
import ts from "typescript";

import type { TextEdit } from "../index.types.ts";
import type { NamedImport } from "./mend-imports.types.ts";

/**
 * The edits that take out of the imports of `types` each name it declares itself.
 * @param types the types file
 */
export function withoutOwnNames(types: ts.SourceFile): TextEdit[] {
  const declarations = types.statements.filter((statement) => ts.isTypeAliasDeclaration(statement) || ts.isInterfaceDeclaration(statement));
  const own = new Set(declarations.map(({ name }) => name.text));
  return namedImports(types).filter(({ elements }) => elements.some(({ name }) => own.has(name.text))).map(({ declaration, elements }) => ({
    start: declaration.getStart(types),
    end: declaration.end,
    text: importText(types, { declaration, elements: elements.filter(({ name }) => !own.has(name.text)) }),
  }));
}

/**
 * The edit that puts back the imports `after` lost, though it still reads their names.
 * @param before the file as it was
 * @param after the file as it is
 */
export function droppedImports(before: ts.SourceFile, after: ts.SourceFile): TextEdit[] {
  const known = new Set(namedImports(after).flatMap(({ elements }) => elements.map(({ name }) => name.text)));
  const missing = shorthandNames(after).difference(known);
  const imports = namedImports(before).map(({ declaration, elements }) => importText(before, { declaration, elements: elements.filter(({ name }) => missing.has(name.text)) }));
  const lines = imports.filter((line) => line !== "");
  const start = after.statements[0]?.getStart(after) ?? 0;
  return lines.length === 0 ? [] : [{ start, end: start, text: `${lines.join("\n")}\n` }];
}

function namedImports(source: ts.SourceFile): NamedImport[] {
  const imports = source.statements.filter((statement) => ts.isImportDeclaration(statement));
  return imports.map((declaration) => ({ declaration, elements: namedElements(declaration) })).filter(({ elements }) => elements.length > 0);
}

/**
 * The names `declaration` imports, or none when it imports a default too.
 * @param declaration the import
 */
export function namedElements(declaration: ts.ImportDeclaration): readonly ts.ImportSpecifier[] {
  const { importClause } = declaration;
  const bindings = importClause?.namedBindings;
  return bindings && ts.isNamedImports(bindings) && !importClause.name ? bindings.elements : [];
}

/**
 * An import of `elements` alone, or nothing when there is none.
 * @param source the file the import is in
 * @param imported the import, and the names to keep of it
 */
function importText(source: ts.SourceFile, imported: NamedImport): string {
  const { declaration, elements } = imported;
  if (elements.length === 0) return "";
  const type = declaration.importClause?.phaseModifier === ts.SyntaxKind.TypeKeyword ? "type " : "";
  return `import ${type}{ ${elements.map((element) => element.getText(source)).join(", ")} } from ${declaration.moduleSpecifier.getText(source)};`;
}

/**
 * The names `source` reads in the short form of a property, `{ name }`.
 * @param source the file
 */
function shorthandNames(source: ts.SourceFile): Set<string> {
  const names = new Set<string>();
  const visit = (node: ts.Node): void => {
    if (ts.isShorthandPropertyAssignment(node)) names.add(node.name.text);
    ts.forEachChild(node, visit);
  };
  visit(source);
  return names;
}
