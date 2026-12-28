import type { TSESTree } from "../../lib/ast.ts";
import type { FunctionNode } from "../../lib/ast.types.ts";
import type { methodOf } from "../../lib/functions.ts";
import type { FunctionUsage } from "../../lib/walks/function-usage.types.ts";

export type Parameter = TSESTree.Parameter;

/** A parameter that is a boolean flag: `flag: boolean`, `flag?: boolean`, `flag = false` or `flag: boolean = x`. */
export interface Flag {
  parameter: Parameter;
  name: string;
  /** The type annotation's text, when there is one. */
  type: string | null;
  /** The default value's text, when there is one. */
  initial: string | null;
  /** `flag: boolean`: annotated, not optional and with no default, so every caller must pass it. */
  required: boolean;
}

/** A flag parameter of a function, with what the function does with `this` and `arguments`. */
export interface FlaggedParameter {
  fn: FunctionNode;
  flag: Flag;
  usage: FunctionUsage;
}

export type Method = NonNullable<ReturnType<typeof methodOf>>;

/** The new text of one parameter, or `null` when it is removed. */
export interface SignatureEdit {
  parameter: Parameter;
  text: string | null;
}
