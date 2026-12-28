import type ts from "typescript";

import type { TSESTree } from "../../lib/ast.ts";

export type ClassNode = TSESTree.ClassDeclaration | TSESTree.ClassExpression;

/** A method of a subclass that overrides a concrete method of its project base class. */
export interface ConcreteOverride {
  member: TSESTree.MethodDefinition;
  method: string;
  overridden: string;
}

/** The class another one extends. */
export interface BaseClass {
  type: ts.Type;
  symbol: ts.Symbol;
}
