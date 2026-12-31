import type ts from "typescript";

import type { TextEdit } from "../index.types.ts";

/** A type with a name of its own. */
export type NamedType = ts.InterfaceDeclaration | ts.TypeAliasDeclaration;

/** A type the lint rule reports: one with a name, or a shape written where it is used. */
export type ReportedType = NamedType | ts.TypeNode;

/** A change that takes types out of their places, and those types as text. */
export interface TypeEdits {
  readonly edits: TextEdit[];
  readonly declarations: string[];
}

/** A module and the types file its types go to, by their paths. */
export interface ModuleFiles {
  readonly file: string;
  readonly typesFile: string;
}

export interface MoveTypesOptions {
  /** Whether a shape written where it is used gets a name and moves too. */
  readonly nameInlineTypes: boolean;
}
