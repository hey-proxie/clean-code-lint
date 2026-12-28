import type { TSESTree } from "./ast.ts";

export type ClassNode = TSESTree.ClassDeclaration | TSESTree.ClassExpression;

export type ClassMember = TSESTree.ClassElement;

/** How a member's key is written: `computed` for `[key]`. */
export interface KeyForm {
  computed: boolean;
}

/** The class member whose code a node runs in, and that member's class body, as `this` sees it. */
export interface ThisOwner {
  body: TSESTree.ClassBody;
  member: ClassMember;
  isStatic: boolean;
}

export type TsWrapper = TSESTree.TSNonNullExpression | TSESTree.TSAsExpression | TSESTree.TSTypeAssertion | TSESTree.TSSatisfiesExpression;

/** A node that can have decorators. */
export interface Decoratable {
  decorators?: unknown[];
}
