import type { FunctionNode, Node } from "../ast.types.ts";

/** What a function's own body does with `arguments` and `this`. Arrow functions share their enclosing function's. */
export interface FunctionUsage {
  usesArguments: boolean;
  usesThis: boolean;
  /** A `return this` (or an arrow whose body is `this`) belongs to this function. */
  returnsThis: boolean;
}

/** Called when a walk leaves a function, with what the function used. */
export type FunctionExit = (functionNode: FunctionNode, usage: FunctionUsage) => void;

/** A function being walked, with what its body has used so far. */
export interface TrackedFunction {
  fn: FunctionNode;
  usage: FunctionUsage;
}

/** A node that holds one expression, such as `(x as T)`. */
export interface ExpressionWrapper {
  expression: Node;
}
