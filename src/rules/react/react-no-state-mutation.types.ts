import type { TSESTree } from "../../lib/ast.ts";

/** The member a mutation writes, and how the message names it. */
export interface StateWrite {
  member: TSESTree.MemberExpression;
  mutation: string;
}
