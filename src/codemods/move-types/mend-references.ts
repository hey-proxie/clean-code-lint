/** Mends what "Move to file" leaves: imports of the types that are not `import type`, files that export a type again from the module it left, and types written as `import("./module").Type`. */
import path from "node:path";

import ts from "typescript";

import type { TextEdit } from "../index.types.ts";
import type { ModuleFiles } from "./index.types.ts";
import { namedElements } from "./mend-imports.ts";
import type { MovedTypes } from "./mend-references.types.ts";

/**
 * The edits that make `source` read each of `moved` from the types file, as a type.
 * @param source a file that may name the module the types left
 * @param module that module and its types file
 * @param moved the names of the types
 */
export function mendedReferences(source: ts.SourceFile, module: ModuleFiles, moved: ReadonlySet<string>): TextEdit[] {
  const edits: TextEdit[] = [];
  const visit = (node: ts.Node): void => {
    edits.push(...editsOf(source, node, { module, moved }));
    ts.forEachChild(node, visit);
  };
  visit(source);
  return edits;
}

function editsOf(source: ts.SourceFile, node: ts.Node, { module, moved }: MovedTypes): TextEdit[] {
  if (ts.isImportDeclaration(node) && names(source, node.moduleSpecifier, module.typesFile)) return importEdits(source, node, moved);
  if (ts.isExportDeclaration(node) && names(source, node.moduleSpecifier, module.file)) return exportEdits(source, node, moved);
  if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument) && names(source, node.argument.literal, module.file)) return importTypeEdits(source, node, moved);
  return [];
}

/**
 * Whether `specifier`, written in `source`, is a relative path to `module`.
 * @param source the file it is written in
 * @param specifier what follows `from`
 * @param module the path of the module
 */
function names(source: ts.SourceFile, specifier: ts.Node | undefined, module: string): specifier is ts.StringLiteral {
  if (!specifier || !ts.isStringLiteral(specifier) || !specifier.text.startsWith(".")) return false;
  return withoutExtension(path.resolve(path.dirname(source.fileName), specifier.text)) === withoutExtension(module);
}

/**
 * `import type` for an import of nothing but moved types: Node runs a file as it is written, and would look for a value.
 * @param source the file it is in
 * @param declaration the import
 * @param moved the names of the types
 */
function importEdits(source: ts.SourceFile, declaration: ts.ImportDeclaration, moved: ReadonlySet<string>): TextEdit[] {
  const { importClause } = declaration;
  const elements = namedElements(declaration);
  const isOnlyTypes = elements.length > 0 && elements.every((element) => element.isTypeOnly || moved.has((element.propertyName ?? element.name).text));
  if (!importClause || !isOnlyTypes || isTypeImport(declaration)) return [];
  const imported = elements.map((element) => element.getText(source).replace(/^type\s+/, ""));
  return [{ start: importClause.getStart(source), end: importClause.end, text: `type { ${imported.join(", ")} }` }];
}

function isTypeImport({ importClause }: ts.ImportDeclaration): boolean {
  return importClause?.phaseModifier === ts.SyntaxKind.TypeKeyword;
}

function exportEdits(source: ts.SourceFile, declaration: ts.ExportDeclaration, moved: ReadonlySet<string>): TextEdit[] {
  const specifier = typesSpecifier(source, declaration.moduleSpecifier as ts.StringLiteral);
  const { exportClause } = declaration;
  if (!exportClause) return [{ start: declaration.end, end: declaration.end, text: `\nexport type * from ${specifier};` }];
  if (!ts.isNamedExports(exportClause)) return [];
  const { false: stay = [], true: go = [] } = Object.groupBy(exportClause.elements, (element) => String(moved.has((element.propertyName ?? element.name).text)));
  if (go.length === 0) return [];
  const list = (elements: readonly ts.ExportSpecifier[]): string => elements.map((element) => element.getText(source)).join(", ");
  const kept = stay.length > 0 ? [`export ${declaration.isTypeOnly ? "type " : ""}{ ${list(stay)} } from ${declaration.moduleSpecifier?.getText(source)};`] : [];
  const text = [...kept, `export type { ${list(go).replaceAll(/\btype\s+/g, "")} } from ${specifier};`].join("\n");
  return [{ start: declaration.getStart(source), end: declaration.end, text }];
}

function importTypeEdits(source: ts.SourceFile, node: ts.ImportTypeNode, moved: ReadonlySet<string>): TextEdit[] {
  const literal = (node.argument as ts.LiteralTypeNode).literal as ts.StringLiteral;
  const isMoved = node.qualifier !== undefined && ts.isIdentifier(node.qualifier) && moved.has(node.qualifier.text);
  return isMoved ? [{ start: literal.getStart(source), end: literal.end, text: typesSpecifier(source, literal) }] : [];
}

/**
 * `"./invoice.types.ts"` for `"./invoice.ts"`, and `"./invoice.types"` for `"./invoice"`.
 * @param source the file it is written in
 * @param specifier the path of a module as an import has it
 */
function typesSpecifier(source: ts.SourceFile, specifier: ts.StringLiteral): string {
  return specifier.getText(source).replace(/(?:\.(?:test|spec))?(\.[cm]?[jt]sx?)?(?=["']$)/, (_, extension: string | undefined) => `.types${extension?.replace(/x$/, "").replace(/\.[cm]/, ".") ?? ""}`);
}

function withoutExtension(file: string): string {
  return file.replace(/\.[cm]?[jt]sx?$/, "");
}
