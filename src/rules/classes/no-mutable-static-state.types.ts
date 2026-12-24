import type { TSESTree } from "../../lib/ast.ts";

export type Body = TSESTree.ClassBody;

/** A write a method of the class makes to one of its static members. */
export interface StaticWrite {
  field: string;
  method: string;
}
