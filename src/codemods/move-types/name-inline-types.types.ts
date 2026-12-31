import type ts from "typescript";

/** A shape with the name it gets, and the type parameters around it that it reads. */
export interface NamedShape {
  readonly name: string;
  readonly shape: ts.TypeNode;
  readonly parameters: readonly ts.TypeParameterDeclaration[];
}
