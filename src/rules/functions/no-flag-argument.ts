import type { Rule, Scope, SourceCode } from "eslint";
import { defineRule } from "../../lib/define-rule.ts";
import { functionName, isModule, type TSESTree } from "../../lib/ast.ts";
import { classOf, constDeclaratorOf, directCall, hasOtherDeclarations, hasSpread, hasUseStrict, isDirectEval, isExported, methodOf, nameVariable, overloadSignatures, ownNameVariable, trackFunctionUsage } from "../../lib/functions.ts";
import type { FunctionNode, Node } from "../../lib/ast.types.ts";
import type { FunctionUsage } from "../../lib/functions.types.ts";
import type { Flag, FlaggedParameter, Method, Parameter, SignatureEdit } from "./no-flag-argument.types.ts";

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

/** The options-object fix for the flag in `found`, or `null` when one of the catalog's conditions does not hold in `sourceCode` (FH-01). */
function fixFor(sourceCode: SourceCode, found: FlaggedParameter): Rule.ReportFixer | null {
  const calls = canRewriteFunction(sourceCode, found) ? callsOf(sourceCode, found.fn) : null;
  const index = found.fn.params.length - 1;
  if (!calls || leavesOutRequiredFlag(found.flag, calls, index)) return null;
  const signatures = signatureEdits(sourceCode, found.fn, found.flag.name);
  if (!signatures) return null;
  return (fixer) => [
    fixer.replaceText(found.flag.parameter as never, optionsParameter(found.flag)),
    ...signatures.map((signature) => fixer.replaceText(signature.parameter as never, signature.text as string)),
    ...calls.flatMap((call) => argumentFix(fixer, call.arguments[index] as TSESTree.Expression | undefined, found.flag.name)),
  ];
}

/**
 * Whether `functionNode` itself meets the fix's conditions: a plain, unexported function of the ES module in `sourceCode`, with
 * `flag` last and, by its `usage`, no use of `arguments`.
 */
function canRewriteFunction(sourceCode: SourceCode, { fn: functionNode, flag, usage }: FlaggedParameter): boolean {
  if (!isModule(sourceCode) || methodOf(functionNode) || flag.parameter.type === "TSParameterProperty") return false;
  if (functionNode.type !== "FunctionDeclaration" && !constDeclaratorOf(functionNode)) return false;
  const isUnsafe = isExported(sourceCode, functionNode) || usage.usesArguments || hasUseStrict(functionNode);
  if (isUnsafe || flag.name === "__proto__") return false;
  const isLast = functionNode.params.indexOf(flag.parameter) === functionNode.params.length - 1;
  return isLast && functionNode.params.every((parameter) => parameter.type !== "Identifier" || parameter.name !== "this");
}

/** Every call of `functionNode` in `sourceCode`, or `null` when a reference is not a direct call without spread arguments. */
function callsOf(sourceCode: SourceCode, functionNode: FunctionNode): TSESTree.CallExpression[] | null {
  const variables = [nameVariable(sourceCode, functionNode), ownNameVariable(sourceCode, functionNode)].filter((variable): variable is Scope.Variable => variable !== null);
  if (variables.length === 0 || variables.some(hasOtherDeclarations)) return null;
  const references = variables.flatMap((variable) => variable.references).map((reference) => reference.identifier as Node);
  const calls = references.filter((identifier) => !isDeclaringName(identifier)).map((identifier) => directCall(identifier));
  return calls.every(isPlainCall) ? calls : null;
}

/** Whether `identifier` is the name a `const` declares, which scope analysis lists as its initialising write. */
function isDeclaringName(identifier: Node): boolean {
  return identifier.parent?.type === "VariableDeclarator" && identifier.parent.id === identifier;
}

/** Whether the fix can edit `call`: it exists and passes no spread arguments. */
function isPlainCall(call: TSESTree.CallExpression | null): call is TSESTree.CallExpression {
  return call !== null && !hasSpread(call);
}

/** Whether one of `calls` leaves out a required `flag` at `index`: it gets no `= {}`, so such a call would throw on destructuring `undefined`. */
function leavesOutRequiredFlag(flag: Flag, calls: TSESTree.CallExpression[], index: number): boolean {
  return flag.required && calls.some((call) => call.arguments.length <= index);
}

/** The new parameter for the flag `name` in each overload signature of `functionNode`, typed from `sourceCode`, or `null` when one cannot be rewritten. */
function signatureEdits(sourceCode: SourceCode, functionNode: FunctionNode, name: string): Array<SignatureEdit> | null {
  const index = functionNode.params.length - 1;
  const signatures = overloadSignatures(functionNode)
    .filter((signature) => index < signature.params.length)
    .map((signature) => ({ parameter: signature.params[index], text: signatureParameter(sourceCode, signature.params[index], name) }));
  return signatures.some((signature) => signature.text === null) ? null : signatures;
}

/**
 * The new text of an overload signature's `parameter` for the flag `name`, `options?: { verbose?: boolean }` with its type
 * read from `sourceCode`, or `null` when it is not a plain annotated name. A signature names the object instead of destructuring it, because an optional binding pattern
 * does not type-check there.
 */
function signatureParameter(sourceCode: SourceCode, parameter: Parameter | undefined, name: string): string | null {
  if (parameter?.type !== "Identifier" || !parameter.typeAnnotation) return null;
  const optional = parameter.optional ? "?" : "";
  const isTaken = isOptionsNameTaken(parameter);
  return `${isTaken ? `${name}Options` : "options"}${optional}: { ${name}${optional}: ${sourceCode.getText(parameter.typeAnnotation.typeAnnotation as never)} }`;
}

/** Whether another parameter of the signature `parameter` belongs to is already named `options`. */
function isOptionsNameTaken(parameter: TSESTree.Identifier): boolean {
  const signature = parameter.parent as TSESTree.TSDeclareFunction;
  return signature.params.some((other) => other !== parameter && other.type === "Identifier" && other.name === "options");
}

/**
 * The options object that replaces `flag`: `{ verbose }: { verbose: boolean }` for a required flag, which keeps it a
 * `boolean` in the body, and `{ verbose = false }: { verbose?: boolean } = {}` for an optional one or one with a default.
 */
function optionsParameter(flag: Flag): string {
  if (flag.required) return `{ ${flag.name} }: { ${flag.name}: ${flag.type} }`;
  const pattern = flag.initial === null ? `{ ${flag.name} }` : `{ ${flag.name} = ${flag.initial} }`;
  return flag.type === null ? `${pattern} = {}` : `${pattern}: { ${flag.name}?: ${flag.type} } = {}`;
}

/** The edit `fixer` makes to one call's flag `argument`, if it passes one: it becomes `{ name: argument }` for the flag `name`. */
function argumentFix(fixer: Rule.RuleFixer, argument: TSESTree.Expression | undefined, name: string): Rule.Fix[] {
  if (!argument) return [];
  if (argument.type === "Identifier" && argument.name === name) return [fixer.replaceText(argument as never, `{ ${name} }`)];
  const isSequence = argument.type === "SequenceExpression";
  return [fixer.insertTextBefore(argument as never, `{ ${name}: ${isSequence ? "(" : ""}`), fixer.insertTextAfter(argument as never, `${isSequence ? ")" : ""} }`)];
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
      "Program:exit": () => { for (const found of flagged) reportFlag(context, found, hasDirectEval ? null : fixFor(sourceCode, found)); },
    };
  },
});
