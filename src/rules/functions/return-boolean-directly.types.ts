import type { TSESTree } from "../../lib/ast.ts";

export type Statement = TSESTree.Statement;

export type Expression = TSESTree.Expression;

/** Whether the function returns the opposite of its test. */
export interface ReturnForm {
  inverse: boolean;
}
