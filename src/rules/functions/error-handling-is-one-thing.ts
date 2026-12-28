import type { Rule } from "eslint";

import { asTs, isFunction, type TSESTree } from "../../lib/ast.ts";
import type { FunctionNode, Node } from "../../lib/ast.types.ts";
import { defineRule } from "../../lib/define-rule.ts";
import type { Statement } from "./error-handling-is-one-thing.types.ts";

/**
 * Reports through `context` each statement of the function `body` before its first `try` that is not a declaration, and each
 * after it that runs code.
 */
function reportAroundTry(context: Rule.RuleContext, body: TSESTree.BlockStatement): void {
  const statements = body.body.filter((statement) => !isNotCode(statement));
  const first = statements.findIndex((statement) => statement.type === "TryStatement");
  if (first === -1) return;
  for (const [index, statement] of statements.entries()) {
    if (index < first && !isDeclarationOnly(statement)) context.report({ node: statement as never, messageId: "beforeTry" });
    else if (index > first && !runsNothing(statement)) context.report({ node: statement as never, messageId: "afterTry" });
  }
}

/**
 * Whether `statement` may come before the `try`: variable declarations, and TypeScript type declarations,
 * which do nothing at run time.
 */
function isDeclarationOnly(statement: Statement): boolean {
  return statement.type === "VariableDeclaration" || statement.type === "TSTypeAliasDeclaration" || statement.type === "TSInterfaceDeclaration";
}

/** Whether `statement`, after the `try`, does not run there: a hoisted function declaration and TypeScript type declarations. */
function runsNothing(statement: Statement): boolean {
  return statement.type === "FunctionDeclaration" || statement.type === "TSDeclareFunction" || statement.type === "TSTypeAliasDeclaration" || statement.type === "TSInterfaceDeclaration";
}

/** Whether `statement` is a directive prologue entry (`"use strict"`) or an empty statement, which are not code the function runs. */
function isNotCode(statement: Statement): boolean {
  return statement.type === "EmptyStatement" || (statement.type === "ExpressionStatement" && typeof statement.directive === "string");
}

/** Whether the `try` statement `node` sits inside a `catch` clause of the same function. */
function isInsideCatch(node: TSESTree.TryStatement): boolean {
  for (let current: Node | undefined = node.parent; current && !isFunction(current); current = current.parent) {
    if (current.type === "CatchClause") return true;
  }
  return false;
}

export default defineRule({
  name: "error-handling-is-one-thing",
  type: "suggestion",
  description: "A function that handles errors does nothing else: its `try` comes first and nothing follows the `catch` or `finally`.",
  why: "When a function does its work and also recovers from failure, a reader cannot follow either path alone, and neither can be tested alone.",
  source: { entry: "FH-07", title: "Clean Code, 2nd Edition", section: "chapter 8 Function Heuristics § Error Handling Is One Thing" },
  messages: {
    beforeTry: {
      problem: "This statement runs before the function's `try`; only variable declarations may come first.",
      refactor: "extract the `try` statement into a function of its own, so that one function handles the error and the other does the work.",
    },
    afterTry: {
      problem: "This statement runs after the function's `try` statement; nothing should follow the `catch` or `finally` block.",
      refactor: "extract the `try` statement into a function of its own, so that one function handles the error and the other does the work.",
    },
    tryInCatch: {
      problem: "This `try` is nested inside a `catch` clause.",
      refactor: "extract the error handling of the `catch` into a function of its own, so each function handles one error.",
    },
  },
  create(context) {
    const checkFunction = (node: unknown) => {
      const body = asTs<FunctionNode>(node).body;
      if (body?.type === "BlockStatement") reportAroundTry(context, body);
    };
    const checkTry = (node: Rule.Node) => {
      if (isInsideCatch(asTs<TSESTree.TryStatement>(node))) context.report({ node, messageId: "tryInCatch" });
    };
    return { FunctionDeclaration: checkFunction, FunctionExpression: checkFunction, ArrowFunctionExpression: checkFunction, TryStatement: checkTry };
  },
});
