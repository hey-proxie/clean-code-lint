import type { Rule, Scope, SourceCode } from "eslint";

import { asTs, type TSESTree } from "../../lib/ast.ts";
import { defineRule } from "../../lib/define-rule.ts";
import { isSkipped, isTodo, readTestCall } from "../../lib/test-calls.ts";
import { assertionBindings } from "./assertion-imports.ts";
import type { NamePattern, Options, TestWalk } from "./test-asserts.types.ts";

/** A name that makes a call an assertion when the callee starts with it: `expect(…)`, `assert.equal(…)`, `assertTaxFor(…)`. */
const ASSERTION_PREFIX = /^(expect|assert)/;

/** A property that makes a member call an assertion: `t.assert.equal(…)` (`node:test`), `ctx.expect(…)` (Vitest), `chai.expect(…)`. */
const ASSERTION_PROPERTY = new Set(["expect", "assert"]);

export default defineRule<[Options]>({
  name: "test-asserts",
  type: "problem",
  description: "Every test asserts, so it passes or fails by itself.",
  why: "A test that checks nothing passes whatever the code does, so it looks like protection and gives none.",
  source: { entry: "TST-05", title: "Clean Code, 2nd Edition", section: "chapter 15 Clean Tests § Self-Validating" },
  messages: {
    noAssertion: {
      problem: "This test makes no assertion, so it passes whatever the code does and someone has to read its output to know whether it worked.",
      refactor:
        "assert the result the test expects (`expect(…)`, `assert.equal(…)`, or a composed assertion such as `assertTaxFor(…)`); name a project's own assertion helpers in the `assertFunctionNames` option.",
    },
  },
  schema: [
    {
      type: "object",
      properties: {
        assertFunctionNames: {
          type: "array",
          items: { type: "string" },
          default: [],
          description: "More functions that count as assertions. `*` matches within one name, `**` across names: `verify*`, `request.**.expect`.",
        },
      },
      additionalProperties: false,
    },
  ],
  defaultOptions: [{ assertFunctionNames: [] }],
  create(context) {
    const walk = startWalk(context);
    return {
      Program(node) {
        walk.imported = assertionBindings(context.sourceCode, asTs<TSESTree.Program>(node));
      },
      CallExpression: (node: unknown) => enterCall(context.sourceCode, walk, asTs<TSESTree.CallExpression>(node)),
      "CallExpression:exit": (node: unknown) => exitCall(context, walk, asTs<TSESTree.CallExpression>(node)),
    } as Rule.RuleListener;
  },
});

function startWalk(context: Rule.RuleContext): TestWalk {
  const options = (context.options[0] ?? {}) as Options;
  return { extra: (options.assertFunctionNames ?? []).map(namePattern), imported: new Set(), open: [] };
}

/**
 * Marks every test open in `walk` as asserted when `call` is an assertion, resolving its names through `sourceCode`, and
 * starts walking `call` when it is a test that runs.
 */
function enterCall(sourceCode: SourceCode, walk: TestWalk, call: TSESTree.CallExpression): void {
  if (walk.open.length > 0 && isAssertionCall(sourceCode, walk, call)) for (const test of walk.open) test.asserted = true;
  if (isRunningTest(call)) walk.open.push({ call, asserted: false });
}

/**
 * Whether `call` asserts: by the names in its callee, built in or matching the option patterns in `walk`, or through an
 * assertion the file imports, resolved through `sourceCode`.
 */
function isAssertionCall(sourceCode: SourceCode, walk: TestWalk, call: TSESTree.CallExpression): boolean {
  const path = calleePath(call.callee);
  if (path && isAssertion(path, walk.extra)) return true;
  return isImportedAssertion(sourceCode, walk.imported, call);
}

/**
 * Whether the callee root of `call` is one of the `imported` assertions (imported or required in this file), and not
 * shadowed where it is called, as the scopes of `sourceCode` resolve it.
 */
function isImportedAssertion(sourceCode: SourceCode, imported: Set<Scope.Variable>, call: TSESTree.CallExpression): boolean {
  const root = calleeRoot(call.callee);
  if (!root || imported.size === 0) return false;
  const variable = resolve(sourceCode.getScope(root as never), root.name);
  return variable !== null && imported.has(variable);
}

/** Whether `call` is a test (not a `describe`) whose callback runs: it has one, and it is neither a todo nor skipped. */
function isRunningTest(call: TSESTree.CallExpression): boolean {
  const test = readTestCall(call);
  if (!test || test.kind === "describe" || !test.callback) return false;
  return !isTodo(test) && !isSkipped(test);
}

/** Stops walking a test of `walk` when its `call` ends, and reports it through `context` when nothing in it asserted. */
function exitCall(context: Rule.RuleContext, walk: TestWalk, call: TSESTree.CallExpression): void {
  const current = walk.open.at(-1);
  if (current?.call !== call) return;
  walk.open.pop();
  if (!current.asserted) context.report({ node: current.call.callee as never, messageId: "noAssertion" });
}

/**
 * `callee` as a list of names, through member accesses and calls: `assert.equal` is `["assert", "equal"]`,
 * `request(app).get("/").expect` is `["request", "get", "expect"]`. `null` when any part is computed or not a name.
 */
function calleePath(callee: TSESTree.Node): string[] | null {
  const target = unwrappedCallee(callee);
  if (target.type === "Identifier") return [target.name];
  if (target.type === "MemberExpression" && !target.computed && target.property.type === "Identifier") {
    const object = calleePath(target.object);
    return object && [...object, target.property.name];
  }
  return null;
}

/** The callee under any call, chain or non-null wrappers around `callee`: `a.b` in `a.b()` and in `a.b!()`. */
function unwrappedCallee(callee: TSESTree.Node): TSESTree.Node {
  let target = callee;
  while (target.type === "CallExpression" || target.type === "ChainExpression" || target.type === "TSNonNullExpression") {
    target = target.type === "CallExpression" ? target.callee : target.expression;
  }
  return target;
}

/** The identifier at the root of `callee`: `equal` in `equal(…)`, `strict` in `strict.equal(…)`, `a` in `a.ok(…)`. */
function calleeRoot(callee: TSESTree.Node): TSESTree.Identifier | null {
  let target = callee;
  while (target.type !== "Identifier") {
    if (target.type === "MemberExpression") target = target.object;
    else if (target.type === "CallExpression") target = target.callee;
    else if (target.type === "ChainExpression" || target.type === "TSNonNullExpression") target = target.expression;
    else return null;
  }
  return target;
}

/** The variable `name` refers to in `scope`, found from the innermost scope outwards. */
function resolve(scope: Scope.Scope, name: string): Scope.Variable | null {
  for (let current: Scope.Scope | null = scope; current; current = current.upper) {
    const variable = current.set.get(name);
    if (variable) return variable;
  }
  return null;
}

/** Reads `name` (`request.**.expect`, `verify*`) into one matcher per name: `*` matches within one name, `**` any number of names. */
function namePattern(name: string): NamePattern {
  return name.split(".").map((part) => (part === "**" ? "**" : wildcard(part)));
}

/** `part`, a name with `*` wildcards, as a pattern for one name: `verify*` matches `verifyTotals`. */
function wildcard(part: string): RegExp {
  const literal = part.split("*").map((text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return new RegExp(`^${literal.join(".*")}$`);
}

function isAssertion(path: string[], extra: NamePattern[]): boolean {
  if (ASSERTION_PREFIX.test(path[0]) || path.slice(1).some((name) => ASSERTION_PROPERTY.has(name))) return true;
  return extra.some((pattern) => matches(pattern, path));
}

function matches(pattern: NamePattern, path: string[]): boolean {
  if (pattern.length === 0) return path.length === 0;
  const [first, ...rest] = pattern;
  if (first === "**") return matches(rest, path) || (path.length > 0 && matches(pattern, path.slice(1)));
  return path.length > 0 && first.test(path[0]) && matches(rest, path.slice(1));
}
