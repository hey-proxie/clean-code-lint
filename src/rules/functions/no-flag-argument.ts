import type { Rule, SourceCode } from "eslint";
import { defineRule } from "../../lib/define-rule.ts";
import { functionName, type TSESTree } from "../../lib/ast.ts";
import { classOf, isDirectEval, methodOf } from "../../lib/functions.ts";
import { trackFunctionUsage } from "../../lib/walks/function-usage.ts";
import { optionsObjectFix } from "./options-object-fix.ts";
import type { FunctionNode } from "../../lib/ast.types.ts";
import type { FunctionUsage } from "../../lib/walks/function-usage.types.ts";
import type { Flag, FlaggedParameter, Method, Parameter } from "./no-flag-argument.types.ts";

/** The flags of `functionNode` the rule reports, read through `sourceCode`, each carrying the `usage` of `functionNode`. */
function flaggedParameters(sourceCode: SourceCode, functionNode: FunctionNode, usage: FunctionUsage): FlaggedParameter[] {
  return functionNode.params
    .map((parameter) => flagOf(sourceCode, parameter))
    .filter((flag): flag is Flag => flag !== null)
    .map((flag) => ({ fn: functionNode, flag, usage }))
    .filter((found) => !isExempt(found));
}

function flagOf(sourceCode: SourceCode, parameter: Parameter): Flag | null {
  if (parameter.type === "Identifier") return isBooleanAnnotation(parameter) ? annotatedFlag(sourceCode, parameter) : null;
  if (parameter.type === "AssignmentPattern") return defaultedFlag(sourceCode, parameter);
  if (parameter.type === "TSParameterProperty") return propertyFlag(sourceCode, parameter);
  return null;
}

function isBooleanAnnotation(identifier: TSESTree.Identifier): boolean {
  return identifier.typeAnnotation?.typeAnnotation.type === "TSBooleanKeyword";
}

/** The flag `parameter` declares as `flag: boolean` or `flag?: boolean`, with its type as written in `sourceCode`. */
function annotatedFlag(sourceCode: SourceCode, parameter: TSESTree.Identifier): Flag {
  return { parameter, name: parameter.name, type: typeText(sourceCode, parameter), initial: null, required: !parameter.optional };
}

/** The flag `parameter` declares as `flag = false` or `flag: boolean = x`, with its type and default as written in `sourceCode`. */
function defaultedFlag(sourceCode: SourceCode, parameter: TSESTree.AssignmentPattern): Flag | null {
  const left = parameter.left;
  if (left.type !== "Identifier") return null;
  const isFlag = isBooleanLiteral(parameter.right) || isBooleanAnnotation(left);
  return isFlag ? { parameter, name: left.name, type: typeText(sourceCode, left), initial: standalone(sourceCode, parameter.right), required: false } : null;
}

/** The flag the constructor parameter property `parameter` declares (`private flag: boolean`), read through `sourceCode`. */
function propertyFlag(sourceCode: SourceCode, parameter: TSESTree.TSParameterProperty): Flag | null {
  const flag = flagOf(sourceCode, parameter.parameter);
  return flag && { ...flag, parameter };
}

function typeText(sourceCode: SourceCode, identifier: TSESTree.Identifier): string | null {
  return identifier.typeAnnotation ? sourceCode.getText(identifier.typeAnnotation.typeAnnotation as never) : null;
}

function isBooleanLiteral(expression: TSESTree.Expression): boolean {
  return expression.type === "Literal" && typeof expression.value === "boolean";
}

/** The text of `expression` in `sourceCode`, made to stand alone after `=` or `:` inside an object literal or pattern. */
function standalone(sourceCode: SourceCode, expression: TSESTree.Expression): string {
  const text = sourceCode.getText(expression as never);
  return expression.type === "SequenceExpression" ? `(${text})` : text;
}

/** Whether the rule says nothing about the flag in `found`. */
function isExempt(found: FlaggedParameter): boolean {
  const member = methodOf(found.fn);
  return isSignatureSetElsewhere(found.fn, member) || isSetter(found, member);
}

/** Whether the signature of `functionNode` is set by someone else: it is a callback, or its `member` overrides or implements one. */
function isSignatureSetElsewhere(functionNode: FunctionNode, member: Method | null): boolean {
  if (isInlineCallback(functionNode)) return true;
  if (!member) return false;
  if ("override" in member && member.override) return true;
  return (classOf(member)?.implements?.length ?? 0) > 0;
}

/** Whether `functionNode` is a callback written directly as a call argument or a JSX attribute. */
function isInlineCallback(functionNode: FunctionNode): boolean {
  const parent = functionNode.parent;
  if (isCallArgument(functionNode)) return true;
  return parent?.type === "JSXExpressionContainer" && parent.parent?.type === "JSXAttribute";
}

function isCallArgument(functionNode: FunctionNode): boolean {
  const parent = functionNode.parent;
  const isCall = parent?.type === "CallExpression" || parent?.type === "NewExpression";
  return isCall && parent.arguments.includes(functionNode as never);
}

/**
 * The setter exception and its kin, for the method `member` that `functionNode` is: a `setFlag(boolean)` method with `flag` last, a
 * `set` accessor, and a fluent setter whose `usage` shows it returns `this`.
 */
function isSetter({ fn: functionNode, flag, usage }: FlaggedParameter, member: Method | null): boolean {
  if (!member) return false;
  if (isSetAccessor(member)) return true;
  if (/^set[A-Z]/.test(methodName(member) ?? "") && functionNode.params.at(-1) === flag.parameter) return true;
  return usage.returnsThis;
}

function isSetAccessor(member: Method): boolean {
  const hasKind = member.type === "MethodDefinition" || member.type === "Property";
  return hasKind && member.kind === "set";
}

/** The key of `member`, when it is a plain name. */
function methodName(member: Method): string | null {
  return member.key.type === "Identifier" && !member.computed ? member.key.name : null;
}

function reportFlag(context: Rule.RuleContext, { fn: functionNode, flag }: FlaggedParameter, fix: Rule.ReportFixer | null): void {
  context.report({
    node: flag.parameter as never,
    messageId: "flagArgument",
    data: { name: flag.name, function: functionName(functionNode) ?? "(anonymous)" },
    ...(fix ? { fix } : {}),
  });
}

/**
 * Flags are collected as functions are seen and reported at the end of the file, once it is known whether a direct `eval`
 * appears anywhere: such an `eval` can read `arguments` or call the function, so no fix is offered then.
 */
export default defineRule({
  name: "no-flag-argument",
  type: "suggestion",
  description: "Don't pass a boolean flag into a function: it says the function does more than one thing.",
  why: "A call like `render(true)` does not say what it asks for, and the function has two jobs to test and change.",
  source: { entry: "FH-01", title: "Clean Code, 2nd Edition", section: "chapter 8 Function Heuristics § Flag Arguments" },
  fixable: "code",
  messages: {
    flagArgument: {
      problem: "Parameter `{{name}}` of `{{function}}` is a boolean flag, so the function does one thing when it is true and another when it is false.",
      refactor:
        "split the function in two, one per value of the flag, each named for what it does (`getLongMonthNames()` and `getShortMonthNames()`, not `getMonthNames(true)`). Where it can see every call, the autofix instead turns the flag into a named property of an options object (`f(x, { verbose: true })`), so each call says what the flag means.",
    },
  },
  create(context) {
    const sourceCode = context.sourceCode;
    const flagged: FlaggedParameter[] = [];
    let hasDirectEval = false;
    return {
      ...trackFunctionUsage((functionNode, usage) => { flagged.push(...flaggedParameters(sourceCode, functionNode, usage)); }),
      CallExpression(node) {
        if (isDirectEval(node as TSESTree.CallExpression)) hasDirectEval = true;
      },
      "Program:exit": () => { for (const found of flagged) reportFlag(context, found, hasDirectEval ? null : optionsObjectFix(sourceCode, found)); },
    };
  },
});
