import type ts from "typescript";

/** One file of a project as TypeScript reads it, with what it takes to look its names up. */
export interface ParsedFile {
  readonly file: string;
  readonly source: ts.SourceFile;
  readonly checker: ts.TypeChecker;
}

/** A type with a name of its own. */
export type NamedType = ts.InterfaceDeclaration | ts.TypeAliasDeclaration;

/** A type the lint rule reports: one with a name, or a shape written where it is used. */
export type ReportedType = NamedType | ts.TypeNode;

/** Text to put in the place of a part of a file. */
export interface TextEdit {
  readonly start: number;
  readonly end: number;
  readonly text: string;
}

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

export interface MoveTypesResult {
  /** How many types moved. */
  readonly moved: number;
  /** The files left as they were, since moving their types would cause a type error. */
  readonly undone: string[];
}

/** Changes the types of a module, and gives how many moved. */
export type TypesChange = () => number;
