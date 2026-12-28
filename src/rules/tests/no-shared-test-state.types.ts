import type { Scope } from "eslint";

import type { TSESTree } from "../../lib/ast.ts";
import type { FunctionNode } from "../../lib/ast.types.ts";

export type Write = TSESTree.AssignmentExpression | TSESTree.UpdateExpression | TSESTree.ForInStatement | TSESTree.ForOfStatement;

/** A write to a variable declared outside the test or hook that makes it. */
export interface OuterWrite {
  identifier: TSESTree.Identifier;
  variable: Scope.Variable;
}

/** The outer writes tests make, reported at the end, and the variables a reset hook assigns, which are not. */
export interface Writes {
  pending: OuterWrite[];
  reset: Set<Scope.Variable>;
}

/** A test or reset hook, and its callback. */
export interface Owner {
  kind: "test" | "hook";
  callback: FunctionNode;
}

/** A node with its place in the text. */
export interface Ranged {
  range: [number, number];
}

/** A node that may know its place in the text. */
export interface MaybeRanged {
  range?: [number, number];
}
