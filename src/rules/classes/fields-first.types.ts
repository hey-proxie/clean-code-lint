import type { TSESTree } from "../../lib/ast.ts";

export type Member = TSESTree.ClassElement;

export type Field = TSESTree.PropertyDefinition | TSESTree.TSAbstractPropertyDefinition;

/** The fields declared after a class's first constructor, method, accessor or `static {}` block, and that member. */
export interface MisplacedFields {
  body: TSESTree.ClassBody;
  first: Member;
  moved: Field[];
}
