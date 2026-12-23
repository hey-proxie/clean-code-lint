import { basename, dirname } from "node:path";
import type { Rule } from "eslint";
import { asTs, type TSESTree } from "../lib/ast.ts";
import { defineRule } from "../lib/define-rule.ts";
import { words } from "../lib/names.ts";

type Options = [{ ignore?: string[] }];

/** File names that say what part a file plays and not what it exports: a directory's index, a program's entry point, a test, a test's fixture or harness, a tool's configuration, a declaration file. */
const NAMED_FOR_ITS_PART = /^(?:index|main|cli|bin|server|setup)\.|(?:fixtures?|harness)\.[a-z]+$|\.(?:test|spec|config|stories|d)\./;

/** How many letters two words must share at their start to be forms of one word: `parse` and `parser`, `summary` and `summarize`. */
const SHARED_START = 4;

/** The names a module of `body` exports that are declared in it, leaving out what it only passes on from other modules. */
function ownExports(body: TSESTree.ProgramStatement[]): string[] {
  return body.flatMap((statement) => {
    if (statement.type === "ExportDefaultDeclaration") return defaultName(statement.declaration);
    if (statement.type !== "ExportNamedDeclaration" || statement.source) return [];
    return statement.declaration ? declaredNames(statement.declaration) : statement.specifiers.map((specifier) => exportedName(specifier.exported));
  });
}

function defaultName(declaration: TSESTree.ExportDefaultDeclaration["declaration"]): string[] {
  if (declaration.type === "Identifier") return [declaration.name];
  return "id" in declaration && declaration.id?.type === "Identifier" ? [declaration.id.name] : [];
}

function declaredNames(declaration: TSESTree.NamedExportDeclarations): string[] {
  const ids = declaration.type === "VariableDeclaration" ? declaration.declarations.map((variable) => variable.id) : ["id" in declaration ? declaration.id : null];
  return ids.flatMap((id) => (id?.type === "Identifier" ? [id.name] : []));
}

function exportedName(exported: TSESTree.Identifier | TSESTree.StringLiteral): string {
  return exported.type === "Identifier" ? exported.name : exported.value;
}

/** Whether a word of the name of the file at `filename`, or of its directory, is also in one of `names`: `board-load/sweep.ts` may export `syncBoardLoad`. */
function sharesAWord(filename: string, names: string[]): boolean {
  const fileWords = [basename(dirname(filename)), ...basename(filename).split(".").slice(0, -1)].flatMap(words);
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

export default defineRule<Options>({
  name: "filename-matches-module",
  type: "suggestion",
  description: "Name a file after what it exports: its name shares a word with at least one export.",
  why: "People look for code by the names of files, so a file called something else is found late, or written a second time.",
  source: { entry: "NAM-25", title: "Clean Code, 2nd Edition", section: "chapter 13 Clean Classes § Classes and Modules versus Files" },
  messages: {
    unrelated: {
      problem: "The file name `{{name}}` (and its directory's name) has no word in common with what the file exports: {{exports}}.",
      refactor: "name the file after what it holds, in the words of its exports. If they have nothing in common, give each its own file.",
    },
  },
  schema: [{ type: "object", properties: { ignore: { type: "array", items: { type: "string" } } }, additionalProperties: false }],
  defaultOptions: [{ ignore: [] }],
  create(context: Rule.RuleContext) {
    const name = basename(context.filename);
    const ignored = ((context.options[0] as Options[0] | undefined)?.ignore ?? []).map((pattern) => new RegExp(pattern));
    if ([NAMED_FOR_ITS_PART, ...ignored].some((pattern) => pattern.test(name))) return {};
    return {
      Program(node) {
        const names = ownExports(asTs<TSESTree.Program>(node).body);
        if (names.length === 0 || sharesAWord(context.filename, names)) return;
        context.report({ node, messageId: "unrelated", data: { name, exports: names.slice(0, 3).map((exported) => `\`${exported}\``).join(", ") } });
      },
    };
  },
});
