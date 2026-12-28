/** The fix of `no-flag-argument`: turns a flag into a named property of an options object, in the function and in every call of it. */
import type { Rule, Scope, SourceCode } from "eslint";

import { isModule, type TSESTree } from "../../lib/ast.ts";
import type { FunctionNode, Node } from "../../lib/ast.types.ts";
import { constDeclaratorOf, directCall, hasOtherDeclarations, hasSpread, hasUseStrict, isExported, methodOf, nameVariable, overloadSignatures, ownNameVariable } from "../../lib/functions.ts";
import type { Flag, FlaggedParameter, Parameter, SignatureEdit } from "./no-flag-argument.types.ts";

/** The options-object fix for the flag in `found`, or `null` when one of the catalog's conditions does not hold in `sourceCode` (FH-01). */
export function optionsObjectFix(sourceCode: SourceCode, found: FlaggedParameter): Rule.ReportFixer | null {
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
