/** `full-names`: writes each name `unicorn/name-replacements` reports in full, everywhere it is used, with TypeScript's own rename. */
import ts from "typescript";

import type { CodemodResult } from "../codemod-command.types.ts";
import type { ParsedFile, TextEdit } from "../index.types.ts";
import type { Project } from "../project.ts";
import { edited } from "../text-edits.ts";
import { withoutNewErrors } from "../type-errors.ts";
import { chosenName } from "./chosen-name.ts";
import type { NameChange } from "./index.types.ts";
import { reportedNames } from "./reported-names.ts";

/**
 * Writes the names of each of `files` in full, and leaves a file as it was where that would cause a type error.
 * @param project the project they are in
 * @param files the paths of the files
 */
export function fullNames(project: Project, files: readonly string[]): CodemodResult {
  const counts = files.map((file) => withoutNewErrors(project, [file], () => renameIn(project, file)));
  return { count: counts.reduce((sum: number, count) => sum + (count ?? 0), 0), undone: files.filter((_, index) => counts[index] === null) };
}

/**
 * How many names of `file` were renamed. It goes on while a name that waited for another can be.
 * @param project the project it is in
 * @param file its path
 */
function renameIn(project: Project, file: string): number {
  const { source } = project.parsed(file);
  const changes = safeChanges(project.root, project.parsed(file)).map((change) => renameEdits(project, file, change));
  const made = changes.filter((edits) => edits.length > 0);
  if (made.length === 0) return 0;
  project.write(file, edited(source.text, made.flat()));
  return made.length + renameIn(project, file);
}

/**
 * The changes that can be made at once: to a name no other file sees, and into one that is free in the file.
 * @param root the directory of the project
 * @param parsed the file
 */
function safeChanges(root: string, parsed: ParsedFile): NameChange[] {
  const used = valueNames(parsed.source);
  const reported = reportedNames(root, parsed).filter(({ name }) => !isSeenOutside(name));
  const changes = reported.map((each) => ({ name: each.name, newName: chosenName(parsed.checker, each) ?? "" })).filter(({ newName }) => newName !== "" && !isTaken(newName, used));
  const oldNames = new Map(changes.map(({ name, newName }) => [newName, name.text]));
  return changes.filter(({ name, newName }) => oldNames.get(newName) === name.text);
}

/**
 * Whether `used` has the name, also when the rule put a `_` after it for that reason.
 * @param newName the name
 * @param used the names the file uses
 */
function isTaken(newName: string, used: ReadonlySet<string>): boolean {
  return used.has(newName) || used.has(newName.replace(/_$/, ""));
}

/**
 * The names `source` uses for values and types. The name of a property is not one: `{ error: e }` does not take `error`.
 * @param source the file
 */
function valueNames(source: ts.SourceFile): Set<string> {
  const names = new Set<string>();
  const visit = (node: ts.Node): void => {
    if (ts.isIdentifier(node) && !isPropertyName(node)) names.add(node.text);
    ts.forEachChild(node, visit);
  };
  visit(source);
  return names;
}

/**
 * Whether `node` names a property where it stands, and so can be the name of a value too.
 * @param node a name
 */
function isPropertyName(node: ts.Identifier): boolean {
  const { parent } = node;
  if (ts.isPropertyAccessExpression(parent)) return parent.name === node;
  if (ts.isBindingElement(parent)) return parent.propertyName === node;
  return ts.isPropertyAssignment(parent) ? parent.name === node : ts.isPropertySignature(parent) || ts.isPropertyDeclaration(parent) || ts.isMethodSignature(parent);
}

/**
 * Whether another file can name it: it is exported, or imported from there.
 * @param name a name where it is declared
 */
function isSeenOutside(name: ts.Identifier): boolean {
  const { parent } = name;
  if (ts.isImportSpecifier(parent) || ts.isImportClause(parent) || ts.isNamespaceImport(parent)) return true;
  const statement = ts.isVariableDeclaration(parent) ? parent.parent.parent : parent;
  return ts.canHaveModifiers(statement) && ts.getModifiers(statement)?.some(({ kind }) => kind === ts.SyntaxKind.ExportKeyword) === true;
}

/**
 * The edits that rename one name, or none when another file would have to change.
 * @param project where to look for its uses
 * @param file the file the name is declared in
 * @param change the name and its new one
 */
function renameEdits(project: Project, file: string, change: NameChange): TextEdit[] {
  const { name, newName } = change;
  const locations = project.service.findRenameLocations(file, name.getStart(), false, false, { providePrefixAndSuffixTextForRename: true }) ?? [];
  if (locations.some(({ fileName }) => fileName !== file)) return [];
  return locations.map(({ textSpan, prefixText = "", suffixText = "" }) => ({ start: textSpan.start, end: textSpan.start + textSpan.length, text: `${prefixText}${newName}${suffixText}` }));
}
