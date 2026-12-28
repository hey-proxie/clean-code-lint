import type { Scope } from "eslint";

import type { TSESTree } from "../../lib/ast.ts";

export interface Options {
  assertFunctionNames?: string[];
}

/** What the walk through a file knows: the project's assertion helpers, the assertions the file imports, and the tests it is in. */
export interface TestWalk {
  /** The `assertFunctionNames` option, as patterns. */
  extra: NamePattern[];
  /** The variables, at the top of the file, that hold an assertion module or function. */
  imported: Set<Scope.Variable>;
  /** The tests being walked, innermost last, each with whether an assertion was found in it yet. */
  open: Array<{ call: TSESTree.CallExpression; asserted: boolean }>;
}

export type NamePattern = Array<RegExp | "**">;
