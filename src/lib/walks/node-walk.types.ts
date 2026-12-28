import type { Node } from "../ast.types.ts";

/** Called with each node of a walk. */
export type NodeVisitor = (node: Node) => void;

/** A value that is a node if its `type` is a string. */
export interface MaybeNode {
  type?: unknown;
}
