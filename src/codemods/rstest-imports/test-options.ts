/** The options of `node:test` that say whether a test is skipped. rstest takes no such option and says nothing about it: it would run the test. */
import ts from "typescript";

import type { ParsedFile, TextEdit } from "../index.types.ts";
import type { RunnerImport, TestWithOptions } from "./rstest-imports.types.ts";

/** Options of `node:test` that decide whether a test runs, and that rstest does not read. */
const UNREAD_OPTIONS = ["skip", "todo", "only"];

const TEST_FUNCTIONS: ReadonlySet<string> = new Set(["default", "test", "it", "describe", "suite"]);

/**
 * The changes that write each `skip` option as a modifier of the test function: `test.skip` or `test.skipIf(…)`.
 * @param parsed the file
 * @param runner its import of `node:test`
 */
export function skipEdits(parsed: ParsedFile, runner: RunnerImport): TextEdit[] {
  const functions = runner.names.filter(({ imported }) => TEST_FUNCTIONS.has(imported)).map(({ local }) => local.text);
  return testsWithOptions(parsed.source, new Set(functions)).flatMap((test) => skipEdit(parsed, test));
}

function testsWithOptions(node: ts.Node, functions: ReadonlySet<string>): TestWithOptions[] {
  const inside: TestWithOptions[] = [];
  ts.forEachChild(node, (child) => {
    inside.push(...testsWithOptions(child, functions));
  });
  if (!ts.isCallExpression(node) || !ts.isIdentifier(node.expression) || !functions.has(node.expression.text)) return inside;
  const options = node.arguments.find((argument) => ts.isObjectLiteralExpression(argument));
  return options ? [...inside, { call: node, options }] : inside;
}

function skipEdit(parsed: ParsedFile, { call, options }: TestWithOptions): TextEdit[] {
  const skip = options.properties.find((property) => property.name?.getText(parsed.source) === "skip");
  if (!skip) return [];
  const modifier = { start: call.expression.end, end: call.expression.end, text: modifierText(parsed, skip) };
  const rest = options.properties.filter((property) => property !== skip).map((property) => property.getText(parsed.source));
  if (rest.length > 0) return [modifier, { start: options.getStart(parsed.source), end: options.end, text: `{ ${rest.join(", ")} }` }];
  const next = call.arguments[call.arguments.indexOf(options) + 1];
  return [modifier, { start: options.getStart(parsed.source), end: next ? next.getStart(parsed.source) : options.end, text: "" }];
}

/** The modifier that skips a test of the `parsed` file when `skip` says so. A reason counts as yes, and an empty one as no, as in `node:test`. */
function modifierText(parsed: ParsedFile, skip: ts.ObjectLiteralElementLike): string {
  const value = ts.isPropertyAssignment(skip) ? skip.initializer : undefined;
  if (value?.kind === ts.SyntaxKind.TrueKeyword) return ".skip";
  if (value?.kind === ts.SyntaxKind.FalseKeyword) return "";
  const written = value?.getText(parsed.source) ?? "skip";
  const isBoolean = value !== undefined && (parsed.checker.getTypeAtLocation(value).flags & ts.TypeFlags.BooleanLike) !== 0;
  return isBoolean ? `.skipIf(${written})` : `.skipIf(Boolean(${written}))`;
}

/**
 * Whether a test in the file is still given an option rstest would not read, such as one in options kept in a variable.
 * @param parsed the file, with its import changed
 */
export function hasLostOption(parsed: ParsedFile): boolean {
  return callsIn(parsed.source).some((call) => losesOption(parsed.checker, call));
}

function callsIn(node: ts.Node): ts.CallExpression[] {
  const calls = ts.isCallExpression(node) ? [node] : [];
  ts.forEachChild(node, (child) => {
    calls.push(...callsIn(child));
  });
  return calls;
}

function losesOption(checker: ts.TypeChecker, call: ts.CallExpression): boolean {
  const takesOptions = checker.getResolvedSignature(call)?.parameters.some((parameter) => typeName(checker, parameter) === "TestOptions");
  return takesOptions === true && call.arguments.some((argument) => hasUnreadOption(checker.getTypeAtLocation(argument)));
}

function hasUnreadOption(type: ts.Type): boolean {
  return UNREAD_OPTIONS.some((option) => type.getProperty(option) !== undefined);
}

function typeName(checker: ts.TypeChecker, symbol: ts.Symbol): string | undefined {
  return checker.getTypeOfSymbol(symbol).getNonNullableType().symbol?.name;
}
