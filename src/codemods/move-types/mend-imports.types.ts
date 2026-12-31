import type ts from "typescript";

/** An import with some of the names it imports. */
export interface NamedImport {
  readonly declaration: ts.ImportDeclaration;
  readonly elements: readonly ts.ImportSpecifier[];
}
