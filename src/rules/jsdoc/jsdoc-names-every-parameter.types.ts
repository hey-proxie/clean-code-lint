import type { TSESTree } from "../../lib/ast.ts";
import type { Node } from "../../lib/ast.types.ts";

/** A function or a signature whose parameters its doc comment names. */
export type Signature =
  | TSESTree.FunctionDeclaration
  | TSESTree.FunctionExpression
  | TSESTree.ArrowFunctionExpression
  | TSESTree.TSDeclareFunction
  | TSESTree.TSEmptyBodyFunctionExpression
  | TSESTree.TSMethodSignature;

/** A name a parameter binds, and the identifier that binds it. */
export interface Binding {
  name: string;
  node: Node;
}

/** One parameter: the names it binds, and whether it is destructured, so an `@param` of any name can document it whole. */
export interface Parameter {
  bindings: Binding[];
  destructured: boolean;
}

/** What a doc comment names: the text of its Markdown code spans, and the parameter names of its `@param` tags that have a description. */
export interface DocumentNames {
  spans: Set<string>;
  tags: string[];
}
