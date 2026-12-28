import type { Scope } from "eslint";

import type { TSESTree } from "../../lib/ast.ts";

export type Parameter = TSESTree.Parameter;

/** A pure delegator, and the variable its name binds. */
export interface FoundDelegator {
  delegation: Delegation;
  self: Scope.Variable;
}

/** A call written `name(…)`. */
export interface CalledByName {
  callee: TSESTree.Identifier;
}

/** The one call a delegator makes, and whether it returns the result. */
export interface DelegatedCall {
  call: TSESTree.CallExpression;
  returns: boolean;
}

export interface Delegation {
  fn: TSESTree.FunctionDeclaration;
  call: TSESTree.CallExpression;
  returns: boolean;
  target: Scope.Variable;
}
