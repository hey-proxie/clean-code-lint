import type ts from "typescript";

/** A name the lint rule reports, and the names it offers instead. */
export interface ReportedName {
  readonly name: ts.Identifier;
  readonly choices: readonly string[];
}

/** A name and the one it gets. */
export interface NameChange {
  readonly name: ts.Identifier;
  readonly newName: string;
}
