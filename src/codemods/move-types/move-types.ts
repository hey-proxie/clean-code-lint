/** `move-types`: moves each type `ts-types-in-types-file` reports to the types file beside its module, and mends the imports. */
import path from "node:path";

import ts from "typescript";

import { typesFileFor } from "../../rules/typescript/ts-types-in-types-file.ts";
import { isEntryPoint } from "./entry-points.ts";
import { exportedAgain } from "./export-again.ts";
import { cutTypes, movableTypes } from "./gather-types.ts";
import type { ModuleFiles, MoveTypesOptions, MoveTypesResult, NamedType, ReportedType, TypeEdits, TypesChange } from "./index.types.ts";
import { droppedImports, withoutOwnNames } from "./mend-imports.ts";
import { mendedReferences } from "./mend-references.ts";
import { moveToTypesFile } from "./move-to-types-file.ts";
import { nameInlineTypes } from "./name-inline-types.ts";
import type { Project } from "./project.ts";
import { reportedTypes } from "./reported-types.ts";
import { edited, withDeclarations } from "./text-edits.ts";
import { countTypeErrors, filesThatName } from "./type-errors.ts";

/**
 * Moves the types of each of `files`, and leaves a file as it was where that would cause a type error.
 * @param project the project they are in
 * @param files the paths of the files
 * @param options what else to move
 */
export function moveTypes(project: Project, files: readonly string[], options: MoveTypesOptions): MoveTypesResult {
  const counts = files.map((file) => moveTypesOf(project, file, options));
  return { moved: counts.reduce((sum: number, count) => sum + (count ?? 0), 0), undone: files.filter((_, index) => counts[index] === null) };
}

/**
 * How many types of `file` moved, or `null` when it was left as it was.
 * @param project the project it is in
 * @param file its path
 * @param options what else to move
 */
function moveTypesOf(project: Project, file: string, options: MoveTypesOptions): number | null {
  if (typesIn(project, file).length === 0) return 0;
  const module = { file, typesFile: typesFileOf(file) };
  return withoutNewErrors(project, module, () => {
    if (options.nameInlineTypes) nameInlineTypesOf(project, module);
    return moveNamedTypes(project, module);
  });
}

/**
 * The path of the types file of `file`. A module and its test have the same one.
 * @param file the path of a file
 */
function typesFileOf(file: string): string {
  return path.join(path.dirname(file), typesFileFor(path.basename(file)));
}

function typesIn(project: Project, file: string): ReportedType[] {
  return reportedTypes(project.root, project.parsed(file));
}

/**
 * What `change` gives, or `null` when it caused a type error and was taken back.
 * @param project the project it changes
 * @param module the module whose types it moves
 * @param change makes the change
 */
function withoutNewErrors(project: Project, module: ModuleFiles, change: TypesChange): number | null {
  const affected = [...new Set([...filesThatName(project, module.file), module.typesFile])];
  const before = affected.map((file) => ({ file, text: project.text(file) }));
  const errors = countTypeErrors(project, affected);
  const result = change();
  if (countTypeErrors(project, affected) <= errors) return result;
  for (const { file, text } of before) project.restore(file, text);
  return null;
}

function nameInlineTypesOf(project: Project, { file, typesFile }: ModuleFiles): void {
  const sharing = project.files().filter((each) => each === typesFile || typesFileOf(each) === typesFile);
  const change = nameInlineTypes(project.parsed(file), typesIn(project, file), sharing.map((each) => project.text(each)).join("\n"));
  if (change.edits.length > 0) gatherAtEnd(project, file, change);
}

function moveNamedTypes(project: Project, module: ModuleFiles): number {
  const parsed = project.parsed(module.file);
  const types = movableTypes(parsed, typesIn(project, module.file), project.text(module.typesFile) ?? "");
  if (types.length === 0) return 0;
  gatherAtEnd(project, module.file, cutTypes(parsed, types));
  moveLastTypes(project, module, types);
  if (isEntryPoint(project, module.file)) project.write(module.file, exportedAgain(project.parsed(module.file).source, module.typesFile, exportedNames(types)));
  return types.length;
}

function exportedNames(types: readonly NamedType[]): string[] {
  return types.filter((type) => type.modifiers?.some(({ kind }) => kind === ts.SyntaxKind.ExportKeyword)).map((type) => type.name.text);
}

function gatherAtEnd(project: Project, file: string, { edits, declarations }: TypeEdits): void {
  const text = edited(project.text(file) ?? "", edits);
  project.write(file, withDeclarations(text, declarations));
}

function moveLastTypes(project: Project, module: ModuleFiles, types: readonly NamedType[]): void {
  const { source: before } = project.parsed(module.file);
  const readers = filesThatName(project, module.file);
  moveToTypesFile(project, module, types.length);
  mendImports(project, before, module.typesFile);
  const moved = new Set(types.map((type) => type.name.text));
  for (const reader of readers) {
    const { source } = project.parsed(reader);
    writeEdits(project, source, mendedReferences(source, module, moved));
  }
}

function mendImports(project: Project, before: ts.SourceFile, typesFile: string): void {
  const { source: types } = project.parsed(typesFile);
  writeEdits(project, types, withoutOwnNames(types));
  const { source: after } = project.parsed(before.fileName);
  writeEdits(project, after, droppedImports(before, after));
}

function writeEdits(project: Project, source: ts.SourceFile, edits: TypeEdits["edits"]): void {
  if (edits.length > 0) project.write(source.fileName, `${edited(source.text, edits).trim()}\n`);
}
