import type ts from "typescript";

import type { TSESTree } from "../../lib/ast.ts";

/** `a.b()` in `a.b().c()`: a call of a method, made on the result of another method call. */
export interface InnerCall {
  call: TSESTree.CallExpression;
  member: TSESTree.MemberExpression;
}

/** A method call on a stranger: `outer` is called on the `result` that `inner` returns. */
export interface StrangerCall {
  outer: TSESTree.MemberExpression;
  inner: InnerCall;
  result: ts.Type;
}

/** The part of a rule's context that reads source text. */
export interface TextSource {
  sourceCode: { getText: (node: never) => string };
}
