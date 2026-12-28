import type { Scope } from "eslint";

import type { TSESTree } from "../../lib/ast.ts";
import type { Node } from "../../lib/ast.types.ts";

export type Declarator = TSESTree.VariableDeclarator & { id: TSESTree.Identifier };

/** A node with a list of statements for a body. */
export interface StatementHolder {
  body: Node[];
}

export interface Candidate {
  declaration: TSESTree.VariableDeclaration;
  declarator: Declarator;
  loop: TSESTree.ForStatement;
  variable: Scope.Variable;
}
