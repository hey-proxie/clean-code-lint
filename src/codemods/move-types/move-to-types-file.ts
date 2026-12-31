/** Moves the last declarations of a file to its types file, with TypeScript's own "Move to file", which also mends every import of them. */
import ts from "typescript";

import type { Project } from "../project.ts";
import { edited } from "../text-edits.ts";
import type { ModuleFiles } from "./index.types.ts";

const REFACTOR = "Move to file";

/**
 * Moves the last `count` statements of a module to its types file.
 * @param project the project they are in
 * @param module the two files
 * @param count how many
 */
export function moveToTypesFile(project: Project, module: ModuleFiles, count: number): void {
  const { file, typesFile } = module;
  if (project.text(typesFile) === undefined) project.write(typesFile, "");
  const changes = changesOfMove(project, module, count);
  for (const { fileName, textChanges } of changes) project.write(fileName, withChanges(project.text(fileName) ?? "", textChanges));
  const types = withoutHeaderOf(project.text(file) ?? "", project.text(typesFile) ?? "");
  project.write(typesFile, tidied(types));
  project.write(file, `${(project.text(file) ?? "").trimEnd()}\n`);
}

function changesOfMove(project: Project, { file, typesFile }: ModuleFiles, count: number): readonly ts.FileTextChanges[] {
  const { source } = project.parsed(file);
  const statements = source.statements.slice(-count);
  const range = { pos: statements[0].getStart(source), end: source.statements.end };
  const format = { ...ts.getDefaultFormatCodeSettings("\n"), indentSize: 2 };
  return project.service.getEditsForRefactor(file, format, range, REFACTOR, REFACTOR, preferencesOf(source.text), { targetFile: typesFile })?.edits ?? [];
}

function withChanges(text: string, changes: readonly ts.TextChange[]): string {
  const edits = changes.map(({ span, newText }) => ({ start: span.start, end: span.start + span.length, text: newText }));
  return edited(text, edits);
}

/**
 * The quotes the imports of `text` have. TypeScript itself finds out how they end.
 * @param text the text of a file
 */
function preferencesOf(text: string): ts.UserPreferences {
  return { allowTextChangesInNewFiles: true, quotePreference: /\bfrom\s+'/.test(text) ? "single" : "double" };
}

/**
 * `types` without the comment `module` starts with. "Move to file" copies it, but it is about the module.
 * @param module the text of the module
 * @param types the text of its types file
 */
function withoutHeaderOf(module: string, types: string): string {
  const header = ts.getLeadingCommentRanges(module, 0)?.map(({ pos, end }) => module.slice(pos, end)).find((comment) => types.startsWith(comment));
  return header === undefined ? types : withoutHeaderOf(module, types.slice(header.length).trimStart());
}

/**
 * `text` with one empty line between its types, and none between a comment and its type, which "Move to file" leaves the other way round.
 * @param text the text of a types file
 */
function tidied(text: string): string {
  const joined = text.replaceAll(/\*\/\n{2,}(?=export )/g, "*/\n");
  const apart = joined.replaceAll(/(?<=[^\n/])\n(?=\/\*\*|export )/g, "\n\n");
  return `${apart.replaceAll(/\n{3,}/g, "\n\n").trim()}\n`;
}
