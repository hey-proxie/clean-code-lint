import type ts from "typescript";

/** A `node:test` import that can be written as one of `@rstest/core`. */
export interface RunnerImport {
  readonly declaration: ts.ImportDeclaration;
  readonly names: readonly RunnerName[];
}

/** One name a file takes from `node:test`. */
export interface RunnerName {
  /** What the file calls it now. */
  readonly local: ts.Identifier;
  /** What `node:test` calls it. */
  readonly imported: string;
  readonly isType: boolean;
}

/** A call that makes a test or a group, and the options written in it. */
export interface TestWithOptions {
  readonly call: ts.CallExpression;
  readonly options: ts.ObjectLiteralExpression;
}
