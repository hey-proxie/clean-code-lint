import type { TSESTree } from "./ast.ts";
import type { Node } from "./ast.types.ts";

export type ClassNode = TSESTree.ClassDeclaration | TSESTree.ClassExpression;

export type ClassMember = TSESTree.ClassElement;

/** How a member's key is written: `computed` for `[key]`. */
export interface KeyForm {
  computed: boolean;
}

/** Called with each node of a walk. */
export type NodeVisitor = (node: Node) => void;

/** A value that is a node if its `type` is a string. */
export interface MaybeNode {
  type?: unknown;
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
