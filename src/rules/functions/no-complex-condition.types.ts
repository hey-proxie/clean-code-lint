import type { TSESTree } from "../../lib/ast.ts";

export type Options = [{ maxOperands?: number }];

export type Expression = TSESTree.Expression;

export interface Shape {
  operators: Set<"&&" | "||">;
  operands: number;
}

/** An `&&` or `||` expression; `??` joins values, not conditions. */
export type AndOr = TSESTree.LogicalExpression & { operator: "&&" | "||" };

/** Reports `test` when it mixes `&&` and `||` or joins more than `max` operands; `kind` names the statement it belongs to. */
export type ConditionCheck = (test: Expression | null | undefined, kind: string) => void;
