import type { Rule } from "eslint";

import { asTs, type TSESTree } from "../../lib/ast.ts";
import { defineRule } from "../../lib/define-rule.ts";
import { resolveAt } from "../../lib/functions.ts";
import { walk } from "../../lib/walks/node-walk.ts";
import type { Written } from "./no-source-text-in-tests.types.ts";

/** The functions of `node:fs` and `node:fs/promises` that read a whole file. */
const READERS = new Set(["readFileSync", "readFile"]);

/** The end of a path to a program's source. */
const SOURCE_FILE = /\.(?:[cm]?[jt]s|[jt]sx)$/;

/** Files with a source extension that are no program's source: declarations and minified files. */
const NOT_SOURCE = /\.(?:d\.[cm]?ts|min\.[cm]?js)$/;

/** Folders whose files are written by a build, come from someone else or are data for tests. */
const NOT_SOURCE_FOLDER = /(?:^|\/)(?:dist|build|out|coverage|node_modules|vendor|__fixtures__|fixtures?|test-?data|__snapshots__)(?:\/|$)/;

/** Names that stand for the test file's own place. */
const OWN_PLACE = new Set(["__dirname", "__filename"]);

export default defineRule({
  name: "no-source-text-in-tests",
  type: "problem",
  description: "A test runs the code it checks, and does not read the code's source as text.",
  why: "A test that matches source text fails when the code is renamed or reformatted and still works, and passes when the line is there but never runs.",
  source: { entry: "TST-09", title: "Clean Code, 2nd Edition", section: "chapter 15 Clean Tests" },
  messages: {
    sourceText: {
      problem: "This test reads the program file `{{file}}` as text, so it checks how the code is written and not what it does.",
      refactor:
        "import the code and assert what it returns or does, with a stand-in for whatever the test cannot run; make a check on how code is written a lint rule.",
    },
  },
  create(context) {
    return {
      CallExpression(node: unknown) {
        reportSourceRead(context, asTs<TSESTree.CallExpression>(node));
      },
    };
  },
});

function reportSourceRead(context: Rule.RuleContext, call: TSESTree.CallExpression): void {
  const [path] = call.arguments;
  if (!path || !READERS.has(calledName(call.callee) ?? "")) return;
  const parts = writtenParts({ sourceCode: context.sourceCode, node: path });
  const file = sourceFileIn(parts);
  if (file === null || !parts.some(isOwnPlace)) return;
  context.report({ node: call as never, messageId: "sourceText", data: { file } });
}

/** The last name of `callee`: `readFileSync` for `readFileSync` and for `fs.readFileSync`. */
function calledName(callee: TSESTree.Node): string | null {
  if (callee.type === "Identifier") return callee.name;
  if (callee.type !== "MemberExpression" || callee.computed) return null;
  return callee.property.type === "Identifier" ? callee.property.name : null;
}

/** Every node that `written` is made of, followed by those of the constants it names. A node in `seen` is not read again. */
function writtenParts(written: Written, seen = new Set<TSESTree.Node>()): TSESTree.Node[] {
  if (seen.has(written.node)) return [];
  seen.add(written.node);
  const own = nodesOf(written.node);
  const constants = own.flatMap((node) => constantValue({ ...written, node }));
  return [...own, ...constants.flatMap((node) => writtenParts({ ...written, node }, seen))];
}

/** `root` and every node in it. */
function nodesOf(root: TSESTree.Node): TSESTree.Node[] {
  const nodes = [root];
  walk(root, (node) => {
    nodes.push(node);
  });
  return nodes;
}

/** What the `const` that `written` names was set to, as a list of one, or an empty list when it names none. */
function constantValue(written: Written): TSESTree.Node[] {
  if (written.node.type !== "Identifier") return [];
  const definition = resolveAt(written.sourceCode, written.node, written.node.name)?.defs[0];
  if (!definition) return [];
  const declarator = asTs(definition.node);
  return declarator.type === "VariableDeclarator" && isWholeConstant(declarator) ? writtenValue(declarator) : [];
}

/** Whether `declarator` is a `const` that holds a whole value, not a part taken out of one. */
function isWholeConstant(declarator: TSESTree.VariableDeclarator): boolean {
  return declarator.parent.kind === "const" && declarator.id.type === "Identifier";
}

/** What `declarator` is set to, as a list of one, or an empty list for what was waited for, such as a loaded module. */
function writtenValue(declarator: TSESTree.VariableDeclarator): TSESTree.Node[] {
  const { init } = declarator;
  return init && init.type !== "AwaitExpression" ? [init] : [];
}

/** Whether `node` stands for where the test file is: `import.meta`, `__dirname` or `__filename`. */
function isOwnPlace(node: TSESTree.Node): boolean {
  if (node.type === "MetaProperty") return node.meta.name === "import";
  return node.type === "Identifier" && OWN_PLACE.has(node.name);
}

/** The path of a program file among the texts in `parts`, or `null` when there is none or the path is to a built file or test data. */
function sourceFileIn(parts: TSESTree.Node[]): string | null {
  const texts = parts.flatMap(textOf);
  if (texts.some((text) => NOT_SOURCE_FOLDER.test(text))) return null;
  return texts.find((text) => SOURCE_FILE.test(text) && !NOT_SOURCE.test(text)) ?? null;
}

/** The text `node` writes out, as a list of one: a string, or a piece of a template. */
function textOf(node: TSESTree.Node): string[] {
  if (node.type === "Literal" && typeof node.value === "string") return [node.value];
  return node.type === "TemplateElement" ? [node.value.cooked ?? node.value.raw] : [];
}
