/**
 * What a function's own body does with `this` and `arguments`, recorded while a rule walks the file (FH-01). It reads the
 * syntax tree only, so it works the same under ESLint and Oxlint.
 */
import type { Rule } from "eslint";

import { asTs, type TSESTree } from "../ast.ts";
import type { FunctionNode, Node } from "../ast.types.ts";
import type { ExpressionWrapper, FunctionExit, TrackedFunction } from "./function-usage.types.ts";

const FUNCTION_TYPES = ["FunctionDeclaration", "FunctionExpression", "ArrowFunctionExpression"] as const;

/**
 * Listeners that record, for every function, whether its body uses `arguments` or `this` and whether it returns `this`.
 * `onExit` is called when a function is left, when its usage is complete.
 */
export function trackFunctionUsage(onExit: FunctionExit): Rule.RuleListener {
  const stack: TrackedFunction[] = [];
  return { ...usageListeners(stack), ...functionListeners(stack, onExit) };
}

/** Listeners that record a use of `this`, `arguments` or `return this` on the function in `stack` it belongs to. */
function usageListeners(stack: TrackedFunction[]): Rule.RuleListener {
  return {
    ThisExpression: () => markOwnerUsage(stack, "usesThis"),
    Identifier(node) {
      if (isArgumentsReference(asTs<TSESTree.Identifier>(node))) markOwnerUsage(stack, "usesArguments");
    },
    ReturnStatement(node) {
      const top = stack.at(-1);
      if (top && isThis(asTs<TSESTree.ReturnStatement>(node).argument)) top.usage.returnsThis = true;
    },
  };
}

/**
 * Marks `usage` on the function whose `this` and `arguments` a node inside `stack`'s top sees: the nearest one that is not
 * an arrow.
 */
function markOwnerUsage(stack: TrackedFunction[], usage: "usesThis" | "usesArguments"): void {
  const owner = nearestNonArrow(stack);
  if (owner) owner.usage[usage] = true;
}

/** The innermost function on `stack` that is not an arrow, since an arrow shares the `this` and `arguments` of its enclosing one. */
function nearestNonArrow(stack: TrackedFunction[]): TrackedFunction | undefined {
  return stack.findLast((entry) => entry.fn.type !== "ArrowFunctionExpression");
}

/** Whether `identifier` reads the `arguments` binding. */
function isArgumentsReference(identifier: TSESTree.Identifier): boolean {
  return identifier.name === "arguments" && isValueReference(identifier);
}

/** Whether `identifier` reads a binding, rather than naming a property or a key. */
function isValueReference(identifier: TSESTree.Identifier): boolean {
  const parent = identifier.parent;
  if (parent?.type === "MemberExpression" && parent.property === identifier && !parent.computed) return false;
  if (isPlainKeyOf(parent, identifier)) return parent.type === "Property" && parent.shorthand;
  return true;
}

/** Whether `identifier` is the non-computed key of `parent`, an object property, a method or a class field. */
function isPlainKeyOf(parent: Node | undefined, identifier: TSESTree.Identifier): parent is TSESTree.Property | TSESTree.MethodDefinition | TSESTree.PropertyDefinition {
  if (parent?.type !== "Property" && parent?.type !== "MethodDefinition" && parent?.type !== "PropertyDefinition") return false;
  return parent.key === identifier && !parent.computed;
}

/** Listeners that push every function onto `stack` when it is entered, and pop it and call `onExit` when it is left. */
function functionListeners(stack: TrackedFunction[], onExit: FunctionExit): Rule.RuleListener {
  const listeners: Rule.RuleListener = {};
  for (const type of FUNCTION_TYPES) {
    listeners[type] = (node: unknown) => {
      stack.push(trackedFunction(asTs<FunctionNode>(node)));
    };
    listeners[`${type}:exit`] = () => exitFunction(stack, onExit);
  }
  return listeners;
}

/** Pops the function that is left, the last one entered, off `stack`, and reports its usage to `onExit`. */
function exitFunction(stack: TrackedFunction[], onExit: FunctionExit): void {
  const entry = stack.pop();
  if (entry) onExit(entry.fn, entry.usage);
}

/** The function `functionNode` as it is entered: nothing used yet, except an arrow whose body is `this`, which returns `this`. */
function trackedFunction(functionNode: FunctionNode): TrackedFunction {
  const isReturningThis = functionNode.type === "ArrowFunctionExpression" && isThis(functionNode.body);
  return { fn: functionNode, usage: { usesArguments: false, usesThis: false, returnsThis: isReturningThis } };
}

const TYPE_WRAPPERS = new Set(["TSAsExpression", "TSSatisfiesExpression", "TSNonNullExpression", "TSTypeAssertion", "ParenthesizedExpression"]);

/**
 * Whether `expression` gives `this`: `this`, or `this` behind a type-only wrapper (`this as this`, `this satisfies X`,
 * `this!`, `<this>this`, parentheses), or as the last expression of a sequence.
 */
export function isThis(expression: Node | null): boolean {
  let current = expression;
  while (current && givesInnerValue(current)) current = innerValue(current);
  return current?.type === "ThisExpression";
}

/** Whether the value of `expression` is the value of an expression inside it: a type-only wrapper, or a sequence. */
function givesInnerValue(expression: Node): boolean {
  return TYPE_WRAPPERS.has(expression.type) || expression.type === "SequenceExpression";
}

/** The expression whose value `expression`, a wrapper or a sequence, gives: the wrapped one, or a sequence's last. */
function innerValue(expression: Node): Node | null {
  return expression.type === "SequenceExpression" ? expression.expressions.at(-1) ?? null : (expression as ExpressionWrapper).expression;
}
