/** `array-sorting`: turns `sort` of a new array into `toSorted`, and names the order texts are sorted in, for `unicorn/no-array-sort` and `unicorn/require-array-sort-compare`. */
import path from "node:path";

import type { Linter } from "eslint";
import unicorn from "eslint-plugin-unicorn";
import ts from "typescript";

import type { CodemodRequest, CodemodResult } from "../codemod-command.types.ts";
import { importPath } from "../import-path.ts";
import type { ParsedFile, TextEdit } from "../index.types.ts";
import { lintReports } from "../lint-reports.ts";
import type { Project } from "../project.ts";
import { edited } from "../text-edits.ts";
import { withoutNewErrors } from "../type-errors.ts";
import type { SortCall } from "./array-sorting.types.ts";
import { isNewArray } from "./new-array.ts";

const COPY_RULE = "unicorn/no-array-sort";
const COMPARE_RULE = "unicorn/require-array-sort-compare";
const COMPARE = "compareCodeUnits";

/** The order JavaScript sorts texts in by itself, so that naming it changes no result. */
const COMPARE_SOURCE = `/**
 * The order \`sort\` puts texts in when it is not told one: by their code units, the same on every computer.
 * @param left a text
 * @param right the text to compare it with
 */
export function ${COMPARE}(left: string, right: string): number {
  if (left === right) return 0;
  return left < right ? -1 : 1;
}
`;

/**
 * Changes the sorting in each of `files`, and leaves a file as it was where that would cause a type error.
 * @param project the project they are in
 * @param files the paths of the files
 * @param request what the command line asks for
 */
export function arraySorting(project: Project, files: readonly string[], request: CodemodRequest): CodemodResult {
  const compareFile = request.compareFile === undefined ? undefined : path.resolve(request.compareFile);
  const isMissing = compareFile !== undefined && project.text(compareFile) === undefined;
  if (isMissing) project.write(compareFile, COMPARE_SOURCE);
  const counts = files.map((file) => withoutNewErrors(project, [file], () => changeSorting(project, file, compareFile)));
  if (isMissing && files.every((file) => !project.text(file)?.includes(COMPARE))) project.restore(compareFile, undefined);
  return { count: counts.reduce((sum: number, count) => sum + (count ?? 0), 0), undone: files.filter((_, index) => counts[index] === null) };
}

function changeSorting(project: Project, file: string, compareFile: string | undefined): number {
  const parsed = project.parsed(file);
  const calls = sortCalls(project.root, parsed);
  const copies = calls.filter(({ rule }) => rule === COPY_RULE).filter(({ call }) => hasToSorted(parsed.checker, call) && isNewArray(call.expression.expression));
  const compares = compareFile === undefined ? [] : calls.filter(({ rule }) => rule === COMPARE_RULE).filter(({ call }) => sortsTexts(parsed.checker, call));
  const changed = copies.length + compares.length;
  if (changed === 0) return 0;
  const edits = [...copies.map(({ call }) => renamed(parsed.source, call)), ...compares.map(({ call }) => insertion(call.arguments.end, COMPARE))];
  const imports = compareFile === undefined || compares.length === 0 ? [] : compareImport(parsed, compareFile);
  project.write(file, edited(parsed.source.text, [...imports, ...edits]));
  return changed;
}

function sortCalls(root: string, parsed: ParsedFile): SortCall[] {
  const reports = lintReports(root, parsed, { plugins: { unicorn }, rules: { [COPY_RULE]: "error", [COMPARE_RULE]: "error" } });
  return reports.map((report) => sortCall(parsed.source, report)).filter((call) => call !== undefined);
}

function sortCall(source: ts.SourceFile, { ruleId, line, column }: Linter.LintMessage): SortCall | undefined {
  const call = callAt(source, source.getPositionOfLineAndCharacter(line - 1, column - 1));
  return call && { rule: ruleId ?? "", call };
}

function callAt(source: ts.SourceFile, start: number): SortCall["call"] | undefined {
  const visit = (node: ts.Node): SortCall["call"] | undefined => {
    if (isMethodCall(node) && node.expression.name.getStart(source) === start) return node;
    return node.pos <= start && start < node.end ? ts.forEachChild(node, visit) : undefined;
  };
  return visit(source);
}

function isMethodCall(node: ts.Node): node is SortCall["call"] {
  return ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression);
}

/**
 * Whether every item `call` sorts is a text. Numbers sorted as texts can be a mistake, so they are left for a person.
 * @param checker looks up the type
 * @param call the call of `sort` or `toSorted`
 */
function sortsTexts(checker: ts.TypeChecker, call: SortCall["call"]): boolean {
  const item = checker.getIndexTypeOfType(checker.getTypeAtLocation(call.expression.expression), ts.IndexKind.Number);
  if (!item) return false;
  const parts = item.isUnion() ? item.types : [item];
  return parts.every(({ flags }) => (flags & ts.TypeFlags.StringLike) !== 0);
}

/**
 * Whether the project's `lib` has `toSorted`, which came with ES2023.
 * @param checker looks up the type
 * @param call the call of `sort`
 */
function hasToSorted(checker: ts.TypeChecker, call: SortCall["call"]): boolean {
  return checker.getTypeAtLocation(call.expression.expression).getProperty("toSorted") !== undefined;
}

function renamed(source: ts.SourceFile, { expression }: SortCall["call"]): TextEdit {
  return { start: expression.name.getStart(source), end: expression.name.end, text: "toSorted" };
}

function insertion(place: number, text: string): TextEdit {
  return { start: place, end: place, text };
}

/**
 * The import of the compare function, or nothing in a file that has it.
 * @param parsed the file
 * @param compareFile the path of the file that exports it
 */
function compareImport(parsed: ParsedFile, compareFile: string): TextEdit[] {
  const { file, source } = parsed;
  if (file === compareFile || new RegExp(String.raw`\b${COMPARE}\b`).test(source.text)) return [];
  return [insertion(source.statements[0].getStart(source), `import { ${COMPARE} } from ${importPath(file, source.text, compareFile)};\n`)];
}
