import type ts from "typescript";

/** A call of an array's `sort` or `toSorted`, and the rule that reports it. */
export interface SortCall {
  readonly rule: string;
  readonly call: ts.CallExpression & { readonly expression: ts.PropertyAccessExpression };
}
