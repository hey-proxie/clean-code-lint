/** The names a file takes from `node:test`, and what rstest calls them. */
import ts from "typescript";

import type { ParsedFile, TextEdit } from "../index.types.ts";
import type { RunnerImport, RunnerName } from "./rstest-imports.types.ts";

/** What rstest calls each name of `node:test` that it has too. */
const RSTEST_NAMES: ReadonlyMap<string, string> = new Map([
  ["default", "test"], ["test", "test"], ["it", "it"], ["describe", "describe"], ["suite", "describe"], ["before", "beforeAll"],
  ["after", "afterAll"], ["beforeEach", "beforeEach"], ["afterEach", "afterEach"], ["TestContext", "TestContext"],
]);

/**
 * The import `source` has of `node:test`, or `undefined` when it uses that module in another way too, or takes a name rstest does not have.
 * @param source the file
 */
export function runnerImport(source: ts.SourceFile): RunnerImport | undefined {
  const [declaration, ...others] = source.statements.filter((statement) => usesNodeRunner(statement));
  if (others.length > 0 || !ts.isImportDeclaration(declaration)) return undefined;
  const names = importedNames(declaration.importClause);
  return names.length > 0 && names.every(({ imported }) => RSTEST_NAMES.has(imported)) ? { declaration, names } : undefined;
}

/**
 * Whether `node` or a node in it names the module `node:test`, to import, load or export from it. A text that only holds the name does not count.
 * @param node a file, or a part of one
 */
export function usesNodeRunner(node: ts.Node): boolean {
  return isRunnerModule(node) || (ts.forEachChild(node, usesNodeRunner) ?? false);
}

function isRunnerModule(node: ts.Node): boolean {
  return ts.isStringLiteral(node) && node.text === "node:test" && namesModule(node);
}

function namesModule({ parent }: ts.StringLiteral): boolean {
  if (ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent)) return true;
  return ts.isCallExpression(parent) && (parent.expression.kind === ts.SyntaxKind.ImportKeyword || parent.expression.getText() === "require");
}

function importedNames(clause: ts.ImportClause | undefined): RunnerName[] {
  if (!clause) return [];
  const isType = clause.phaseModifier === ts.SyntaxKind.TypeKeyword;
  const { name, namedBindings } = clause;
  const byDefault = name ? [{ local: name, imported: "default", isType }] : [];
  if (!namedBindings) return byDefault;
  if (ts.isNamespaceImport(namedBindings)) return [];
  return [...byDefault, ...namedBindings.elements.map((element) => ({ local: element.name, imported: (element.propertyName ?? element.name).text, isType: isType || element.isTypeOnly }))];
}

/**
 * The changes that take a file's test functions from rstest: the import itself, and each place that uses a name rstest has another word for.
 * @param parsed the file
 * @param runner its import of `node:test`
 */
export function importEdits(parsed: ParsedFile, runner: RunnerImport): TextEdit[] {
  const { declaration, names } = runner;
  const present = rstestImport(parsed.source);
  const specifiers = [...new Set([...(present ? specifiersOf(present) : []), ...names.map((name) => specifierText(name))])];
  const written = { start: declaration.getStart(parsed.source), end: declaration.end, text: `import { ${specifiers.join(", ")} } from "@rstest/core";` };
  const removed = present ? [{ start: present.getStart(parsed.source), end: nextLine(parsed.source.text, present.end), text: "" }] : [];
  return [written, ...removed, ...names.filter((name) => isRenamed(name)).flatMap((name) => renames(parsed, name))];
}

/** Where the line of `text` after `end` starts, when nothing else follows on the same line. */
function nextLine(text: string, end: number): number {
  return text[end] === "\n" ? end + 1 : end;
}

/** The import `source` has of rstest already, which the new one takes the place of. */
function rstestImport(source: ts.SourceFile): ts.ImportDeclaration | undefined {
  const imports = source.statements.filter((statement) => ts.isImportDeclaration(statement));
  return imports.find(({ importClause, moduleSpecifier }) => moduleSpecifier.getText(source).slice(1, -1) === "@rstest/core" && importClause?.namedBindings?.kind === ts.SyntaxKind.NamedImports);
}

function specifiersOf({ importClause }: ts.ImportDeclaration): string[] {
  const bindings = importClause?.namedBindings;
  if (!bindings || !ts.isNamedImports(bindings)) return [];
  const isType = importClause.phaseModifier === ts.SyntaxKind.TypeKeyword;
  return bindings.elements.map((element) => `${isType ? "type " : ""}${element.getText()}`);
}

/** How the import writes `name`: under rstest's word, unless the file gave it a name of its own. */
function specifierText(name: RunnerName): string {
  const exported = rstestName(name);
  const { local, imported, isType } = name;
  const isOwnName = imported !== local.text && !(imported === "default" && local.text === exported);
  return `${isType ? "type " : ""}${isOwnName ? `${exported} as ${local.text}` : exported}`;
}

function rstestName({ imported }: RunnerName): string {
  return RSTEST_NAMES.get(imported) ?? imported;
}

function isRenamed(name: RunnerName): boolean {
  return name.imported === name.local.text && rstestName(name) !== name.imported;
}

function renames({ source, checker }: ParsedFile, name: RunnerName): TextEdit[] {
  const symbol = checker.getSymbolAtLocation(name.local);
  const uses = identifiersIn(source).filter((each) => each !== name.local && each.text === name.local.text && checker.getSymbolAtLocation(each) === symbol);
  return uses.map((each) => ({ start: each.getStart(source), end: each.end, text: rstestName(name) }));
}

function identifiersIn(node: ts.Node): ts.Identifier[] {
  if (ts.isIdentifier(node)) return [node];
  const identifiers: ts.Identifier[] = [];
  ts.forEachChild(node, (child) => {
    identifiers.push(...identifiersIn(child));
  });
  return identifiers;
}
