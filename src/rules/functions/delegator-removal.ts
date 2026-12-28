/** The fix of `no-pure-delegator`: removes the delegator and calls its target instead, where that does the same thing. */
import type { Rule, Scope, SourceCode } from "eslint";
import { commentsBefore, commentsIn } from "../../lib/comments.ts";
import { isModule, type TSESTree } from "../../lib/ast.ts";
import { isDirectiveComment, isDocumentComment, removeRange } from "../../lib/safe-fix.ts";
import { directCall, hasOtherDeclarations, hasSpread, overloadSignatures, resolveAt } from "../../lib/functions.ts";
import type { Comment, Node } from "../../lib/ast.types.ts";
import type { Delegation } from "./no-pure-delegator.types.ts";

/** The literals that take their type from the parameter they are passed to. */
const CONTEXTUALLY_TYPED = new Set(["ArrowFunctionExpression", "FunctionExpression", "ObjectExpression", "ArrayExpression"]);

/** The fix in `sourceCode` that removes the delegator of `delegation`, named by `self`, or `null` when `canFix` says no. */
export function delegatorRemoval(sourceCode: SourceCode, delegation: Delegation, self: Scope.Variable): Rule.ReportFixer | null {
  if (!canFix(sourceCode, delegation, self)) return null;
  const { fn: functionNode, target } = delegation;
  const start = documentCommentOf(sourceCode, functionNode)?.range[0] ?? functionNode.range[0];
  return (fixer) => [
    removeRange(fixer, sourceCode, [start, functionNode.range[1]]),
    ...self.references.map((reference) => fixer.replaceText(reference.identifier as never, target.name)),
  ];
}

/**
 * Whether every condition of the catalog's fix (ONE-02) holds for `delegation`: its delegator can go, its target is stable, and
 * every reference to `self` can call the target instead, as resolved in `sourceCode`.
 */
function canFix(sourceCode: SourceCode, delegation: Delegation, self: Scope.Variable): boolean {
  if (!canRemoveDelegator(sourceCode, delegation) || !isStableTarget(delegation.target) || hasOtherDeclarations(self)) return false;
  return self.references.every((reference) => canRedirect(sourceCode, delegation, reference));
}

/**
 * Whether the delegator `functionNode` itself can go: a plain function with plain parameters, not generic in itself or its `call`, not
 * overloaded, and neither a script global nor next to a directive in `sourceCode`.
 */
function canRemoveDelegator(sourceCode: SourceCode, { fn: functionNode, call }: Delegation): boolean {
  if (isAsyncOrGenerator(functionNode) || isGeneric(functionNode, call)) return false;
  const isPlain = functionNode.params.every((parameter) => parameter.type === "Identifier" && parameter.name !== "this" && parameter.name !== "arguments");
  if (!isPlain || overloadSignatures(functionNode).length > 0) return false;
  if (!isModule(sourceCode) && functionNode.parent?.type === "Program") return false;
  return !touchesDirective(sourceCode, functionNode);
}

function isAsyncOrGenerator(functionNode: TSESTree.FunctionDeclaration): boolean {
  return functionNode.async || functionNode.generator;
}

/** Whether the delegator `functionNode` declares type parameters or its `call` passes type arguments, which calling the target directly would lose. */
function isGeneric(functionNode: TSESTree.FunctionDeclaration, call: TSESTree.CallExpression): boolean {
  return Boolean(functionNode.typeParameters || call.typeArguments);
}

/** Whether any comment of `sourceCode` inside or directly above the delegator `functionNode` is a directive, which no fix may remove or move. */
function touchesDirective(sourceCode: SourceCode, functionNode: TSESTree.FunctionDeclaration): boolean {
  const inside = commentsIn(sourceCode).filter((comment) => comment.range[0] >= functionNode.range[0] && comment.range[1] <= functionNode.range[1]) as Comment[];
  const above = commentsBefore(sourceCode, functionNode).at(-1);
  return [...inside, ...(above ? [above] : [])].some(isDirectiveComment);
}

/** Whether `target` is a hoisted function declaration that is never reassigned, so calling it directly reads the same function. */
function isStableTarget(target: Scope.Variable): boolean {
  return target.defs[0].type === "FunctionName" && target.references.every((reference) => !reference.isWrite());
}

/**
 * Whether `reference` to the delegator `functionNode` can call `target` instead and do the same thing: a plain call where `target`
 * resolves the same in `sourceCode`, standing as a statement of its own unless `functionNode` `returns` the call's result.
 */
function canRedirect(sourceCode: SourceCode, { fn: functionNode, returns, target }: Delegation, reference: Scope.Reference): boolean {
  const site = directCall(reference.identifier as Node);
  if (!site || !isPlainCall(site, functionNode)) return false;
  const isAnnotated = functionNode.params.some((parameter) => parameter.type === "Identifier" && parameter.typeAnnotation);
  if (isAnnotated && site.arguments.some((argument) => isContextuallyTyped(argument))) return false;
  if (resolveAt(sourceCode, site, target.name) !== target) return false;
  const statement = site.parent?.type === "ChainExpression" ? site.parent.parent : site.parent;
  return returns || statement?.type === "ExpressionStatement";
}

/** Whether the call `site` passes one plain argument per parameter of the delegator `functionNode`, with no spread and no type arguments. */
function isPlainCall(site: TSESTree.CallExpression, functionNode: TSESTree.FunctionDeclaration): boolean {
  return !hasSpread(site) && site.arguments.length === functionNode.params.length && !site.typeArguments;
}

/**
 * Whether `argument` takes its type from the parameter it is passed to: a function, an object or an array literal, also
 * as a branch of `?:`, `&&`, `||` or `??` or the last expression of a sequence. Passed to `g` instead, it would be typed
 * by `g`'s parameter, and an arrow's `value` could become an implicit `any` (TS7006).
 */
function isContextuallyTyped(argument: Node): boolean {
  if (CONTEXTUALLY_TYPED.has(argument.type)) return true;
  return valueBranches(argument).some((branch) => isContextuallyTyped(branch));
}

/** The expressions the value of `argument` comes from: the branches of `?:`, both sides of `&&`, `||` or `??`, the last of a sequence. */
function valueBranches(argument: Node): Node[] {
  switch (argument.type) {
    case "ConditionalExpression":
      return [argument.consequent, argument.alternate];
    case "LogicalExpression":
      return [argument.left, argument.right];
    case "SequenceExpression":
      return [argument.expressions.at(-1) as Node];
    default:
      return [];
  }
}

/** The doc comment directly above `functionNode` in `sourceCode`, which goes with it; `null` when there is none. */
function documentCommentOf(sourceCode: SourceCode, functionNode: Node): Comment | null {
  const before = commentsBefore(sourceCode, functionNode);
  const last = before.at(-1);
  if (!last || !isDocumentComment(last) || isDirectiveComment(last)) return null;
  return sourceCode.text.slice(last.range[1], functionNode.range[0]).trim() === "" ? last : null;
}
