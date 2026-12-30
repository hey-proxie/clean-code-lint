import path from "node:path";

import type { Rule, SourceCode } from "eslint";

import { asTs, type TSESTree } from "../../lib/ast.ts";
import { defineRule } from "../../lib/define-rule.ts";
import { pathNames } from "../../lib/path-names.ts";
import { words } from "../../lib/words.ts";
import type { Options, OwnExport } from "./filename-matches-module.types.ts";

/** File names that say what part a file plays and not what it exports: a directory's index, a program's entry point, a test, a test's fixture or harness, a tool's configuration, a declaration file. */
const NAMED_FOR_ITS_PART = /^(?:index|main|cli|bin|server|setup)\.|(?:fixtures?|harness)\.[a-z]+$|\.(?:test|spec|config|stories|d)\./;

/** An export that does not say what the module is: a program's entry function, or a constant such as `REPO`. */
const SAYS_NOTHING_OF_THE_MODULE = /^(?:main|[A-Z][A-Z0-9_]*)$/;

/** A directory of test fixtures: `fixtures`, `__fixtures__`, `isolation-fixtures`. */
const FIXTURES = /(?:^|[-_])fixtures?_*$/;

/** How many letters two words must share at their start to be forms of one word: `parse` and `parser`, `summary` and `summarize`. */
const SHARED_START = 4;

/** What a module of `body`, read from `sourceCode`, exports that is declared in it, leaving out what it only passes on from other modules. */
function ownExports(body: TSESTree.ProgramStatement[], sourceCode: SourceCode): OwnExport[] {
  return body.flatMap((statement) => {
    if (statement.type === "ExportDefaultDeclaration") return defaultName(statement.declaration).map((name) => ({ name, isType: false }));
    if (statement.type !== "ExportNamedDeclaration" || statement.source) return [];
    return statement.declaration ? declaredExports(statement.declaration, sourceCode) : statement.specifiers.map((specifier) => listedExport(specifier, statement));
  });
}

/** The exports of `declaration`, written after `export` in `sourceCode`. */
function declaredExports(declaration: TSESTree.NamedExportDeclarations, sourceCode: SourceCode): OwnExport[] {
  const isType = declaration.type === "TSInterfaceDeclaration" || declaration.type === "TSTypeAliasDeclaration";
  return declaredNames(declaration, sourceCode).map((name) => ({ name, isType }));
}

/** The export `specifier` of `list` names. Either can say that it is a type: `export { type Row }`, `export type { Row }`. */
function listedExport(specifier: TSESTree.ExportSpecifier, list: TSESTree.ExportNamedDeclaration): OwnExport {
  return { name: exportedName(specifier.exported), isType: specifier.exportKind === "type" || list.exportKind === "type" };
}

function defaultName(declaration: TSESTree.ExportDefaultDeclaration["declaration"]): string[] {
  if (declaration.type === "Identifier") return [declaration.name];
  return "id" in declaration && declaration.id?.type === "Identifier" ? [declaration.id.name] : [];
}

/** The names `declaration` declares in `sourceCode`, those of a pattern too: `const { parse, print: show } = …` declares `parse` and `show`. */
function declaredNames(declaration: TSESTree.NamedExportDeclarations, sourceCode: SourceCode): string[] {
  if (declaration.type === "VariableDeclaration") return sourceCode.getDeclaredVariables(declaration as Rule.Node).map((variable) => variable.name);
  return "id" in declaration && declaration.id?.type === "Identifier" ? [declaration.id.name] : [];
}

function exportedName(exported: TSESTree.Identifier | TSESTree.StringLiteral): string {
  return exported.type === "Identifier" ? exported.name : exported.value;
}

/** Whether a module of `body` with `exports` has one function, class or value that it is there for, so the file can be named after it. */
function hasOneMainExport(body: TSESTree.ProgramStatement[], exports: OwnExport[]): boolean {
  const doesPassOn = body.some((statement) => statement.type === "ExportAllDeclaration" || (statement.type === "ExportNamedDeclaration" && statement.source));
  const values = exports.filter((exported) => !exported.isType);
  return !doesPassOn && values.length === 1 && !SAYS_NOTHING_OF_THE_MODULE.test(values[0].name);
}

export default defineRule<Options>({
  name: "filename-matches-module",
  type: "suggestion",
  description: "Name a file after its one main export: the two names share a word.",
  why: "People look for code by the names of files, so a file called something else is found late, or written a second time.",
  source: { entry: "NAM-25", title: "Clean Code, 2nd Edition", section: "chapter 13 Clean Classes § Classes and Modules versus Files" },
  messages: {
    unrelated: {
      problem: "The file name `{{name}}` (and its directory's name) has no word in common with what the file exports: {{exports}}.",
      refactor: "name the file after what it holds, in the words of its exports. If they have nothing in common, give each its own file.",
    },
  },
  schema: [{ type: "object", properties: { ignore: { type: "array", items: { type: "string" } }, severalExports: { type: "boolean" } }, additionalProperties: false }],
  defaultOptions: [{ ignore: [], severalExports: false }],
  create(context: Rule.RuleContext) {
    const { ignore = [], severalExports = false } = (context.options[0] as Options[0] | undefined) ?? {};
    if (isNamedForItsPart(context) || ignore.some((pattern) => new RegExp(pattern).test(path.basename(context.filename)))) return {};
    return {
      Program(node) {
        const { body } = asTs<TSESTree.Program>(node);
        const exports = ownExports(body, context.sourceCode);
        const isChecked = severalExports || hasOneMainExport(body, exports);
        if (isChecked && exports.length > 0) reportUnrelatedName(context, exports);
      },
    };
  },
});

/** Whether the file `context` lints is named for the part it plays, or is in a directory of test fixtures. */
function isNamedForItsPart(context: Rule.RuleContext): boolean {
  const { filename, cwd } = context;
  return NAMED_FOR_ITS_PART.test(path.basename(filename)) || pathNames(filename, cwd).some(({ name, messageId }) => messageId === "directory" && FIXTURES.test(name));
}

/** Reports the file `context` lints when its name shares no word with `exports`. */
function reportUnrelatedName(context: Rule.RuleContext, exports: OwnExport[]): void {
  const names = exports.map((exported) => exported.name);
  if (sharesAWord(context.filename, names)) return;
  const listed = names.slice(0, 3).map((name) => `\`${name}\``).join(", ");
  context.report({ node: context.sourceCode.ast, messageId: "unrelated", data: { name: path.basename(context.filename), exports: listed } });
}

/** Whether a word of the name of the file at `filename`, or of its directory, is also in one of `names`: `board-load/sweep.ts` may export `syncBoardLoad`. */
function sharesAWord(filename: string, names: string[]): boolean {
  const fileWords = [path.basename(path.dirname(filename)), ...path.basename(filename).split(".").slice(0, -1)].flatMap(words);
  return names.flatMap(words).some((word) => fileWords.some((fileWord) => areAlike(word, fileWord)));
}

/** Whether `one` and `other` are the same word, or two forms of it. */
function areAlike(one: string, other: string): boolean {
  if (one === other) return true;
  const shorter = Math.min(one.length, other.length);
  const shared = [...one].findIndex((letter, index) => letter !== other[index]);
  const start = shared === -1 ? shorter : shared;
  return start >= SHARED_START && start >= shorter - 2;
}
