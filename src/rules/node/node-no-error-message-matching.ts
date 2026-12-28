import type { Rule, SourceCode } from "eslint";

import { asTs, isFunction, type TSESTree } from "../../lib/ast.ts";
import type { FunctionNode, Node } from "../../lib/ast.types.ts";
import { defineNodeRule } from "../../lib/define-rule.ts";
import { methodName } from "./node-calls.ts";

/** The string methods that test a message's text. */
const MATCHING_METHODS = new Set(["startsWith", "endsWith", "includes", "indexOf", "match", "search"]);
const EQUALITY_OPERATORS = new Set(["===", "!==", "==", "!="]);

/** Reports in `context` each `.message` of the error parameter of `owner` that is tested against text. */
function reportMessageMatches(context: Rule.RuleContext, owner: TSESTree.CatchClause | FunctionNode): void {
  const parameter = errorParameter(owner);
  if (!parameter) return;
  for (const message of textTestedMessages(context.sourceCode, owner, parameter)) {
    context.report({ node: message as never, messageId: "messageMatch", data: { name: parameter.name } });
  }
}

/** The `<parameter>.message` expressions, among the references in `sourceCode` to `parameter` (the error parameter of `owner`), tested against text. */
function textTestedMessages(sourceCode: SourceCode, owner: TSESTree.CatchClause | FunctionNode, parameter: TSESTree.Identifier): TSESTree.MemberExpression[] {
  const variable = sourceCode.getDeclaredVariables(owner as never).find((declared) => declared.name === parameter.name);
  return (variable?.references ?? []).flatMap((reference) => textTestedMessage(asTs<TSESTree.Identifier>(reference.identifier)) ?? []);
}

/** The `<identifier>.message` that `identifier` is the object of, when it is tested against text; `null` otherwise. */
function textTestedMessage(identifier: TSESTree.Identifier): TSESTree.MemberExpression | null {
  const message = identifier.parent;
  return isMessageOf(message, identifier) && isTextTest(message) ? message : null;
}

/** Whether `node` reads the `message` of `error`, written without brackets. */
function isMessageOf(node: Node | null, error: TSESTree.Identifier): node is TSESTree.MemberExpression {
  return node?.type === "MemberExpression" && node.object === error && !node.computed && node.property.type === "Identifier" && node.property.name === "message";
}

/** Whether `message` (an `error.message`) is tested against text: `message.includes(…)`, `message === …` or `/re/.test(message)`. */
function isTextTest(message: TSESTree.MemberExpression): boolean {
  const parent = message.parent;
  if (parent.type === "BinaryExpression") return EQUALITY_OPERATORS.has(parent.operator);
  if (parent.type === "MemberExpression" && parent.object === message) {
    return parent.parent.type === "CallExpression" && parent.parent.callee === parent && MATCHING_METHODS.has(methodName(parent.parent) ?? "");
  }
  if (parent.type !== "CallExpression" || parent.arguments[0] !== message) return false;
  const { callee } = parent;
  return methodName(parent) === "test" && callee.type === "MemberExpression" && isRegExp(callee.object);
}

/** Whether `node` is a regular expression: a literal, or `new RegExp(…)` / `RegExp(…)`. */
function isRegExp(node: Node): boolean {
  if (node.type === "Literal") return "regex" in node && Boolean(node.regex);
  return (node.type === "NewExpression" || node.type === "CallExpression") && node.callee.type === "Identifier" && node.callee.name === "RegExp";
}

/** The error parameter of `owner`, a `catch` clause or a function passed to `.catch(…)`, when it is a plain identifier. */
function errorParameter(owner: TSESTree.CatchClause | FunctionNode): TSESTree.Identifier | null {
  const parameter = owner.type === "CatchClause" ? owner.param : owner.params[0];
  return parameter?.type === "Identifier" ? parameter : null;
}

export default defineNodeRule({
  name: "node-no-error-message-matching",
  type: "suggestion",
  description: "Tell errors apart by their `code` or their class, not by matching the text of their message.",
  why: "Messages are written for people and change between versions, so code that matches their text breaks without warning; a `code` stays.",
  source: { entry: "NODE-06", title: "Distributed Systems with Node.js", section: "§ Exceptions, Rejections, and Emitted Errors" },
  messages: {
    messageMatch: {
      problem: "`{{name}}.message` is tested against text to tell which error this is, and that text is written for people and can change in any release.",
      refactor: "test `{{name}}.code`, or `{{name}} instanceof` a class the library exports; if the library gives neither, ask it for a `code`, and turn this rule off with a directive on this line until it does.",
    },
  },
  create(context) {
    return {
      CatchClause(node) {
        reportMessageMatches(context, asTs(node));
      },
      CallExpression(node) {
        const call = asTs<TSESTree.CallExpression>(node);
        const [callback] = call.arguments;
        if (methodName(call) === "catch" && isFunction(callback)) reportMessageMatches(context, callback);
      },
    };
  },
});
