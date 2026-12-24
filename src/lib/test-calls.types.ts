import type { TSESTree } from "./ast.ts";
import type { FunctionNode } from "./ast.types.ts";

export type TestKind = "it" | "test" | "describe";

/** What the base name of a test call says: `xit` is a disabled `it`. */
export interface TestBase {
  kind: TestKind;
  disabledByPrefix: boolean;
}

/** What a call to a test function is. */
export interface TestCall {
  call: TSESTree.CallExpression;
  kind: TestKind;
  /** The base name as written: `it`, `xit`, `describe` … */
  base: TSESTree.Identifier;
  /** The modifiers in order, such as `["skip"]` for `it.skip(…)` or `["concurrent", "only"]`. */
  modifiers: TSESTree.Identifier[];
  /** The options object, `node:test`'s second argument (`it("name", { skip: true }, fn)`), when it is written inline. */
  options: TSESTree.ObjectExpression | null;
  /** The test or group's own function, when it is written inline as the last argument. */
  callback: FunctionNode | null;
}

/** A test callee's base name and its modifiers, in order. */
export interface CalleeParts {
  base: TSESTree.Identifier;
  modifiers: TSESTree.Identifier[];
}

/** A member access written with a name, `a.b`. */
export interface NamedProperty {
  property: TSESTree.Identifier;
}
