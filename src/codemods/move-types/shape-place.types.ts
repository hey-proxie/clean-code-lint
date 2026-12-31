import type ts from "typescript";

/** Where a shape is written, and so what it can be named after. */
export interface ShapePlace {
  /** The name of the value that has the shape, such as `deps`, or of what it is, such as `Result`. */
  readonly role?: string;
  /** The name of the function the shape is a parameter or the result of. */
  readonly owner?: string;
}

/** A shape with the place it stands in. */
export interface PlacedShape {
  readonly shape: ts.TypeNode;
  readonly place: ShapePlace;
}

/** The names a file's new types may not have, and TypeScript's answer to whether a name is known everywhere. */
export type IsTaken = (name: string) => boolean;
