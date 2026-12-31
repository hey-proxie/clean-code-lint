import type ts from "typescript";

/** One file of a project as TypeScript reads it, with what it takes to look its names up. */
export interface ParsedFile {
  readonly file: string;
  readonly source: ts.SourceFile;
  readonly checker: ts.TypeChecker;
}

/** Text to put in the place of a part of a file. */
export interface TextEdit {
  readonly start: number;
  readonly end: number;
  readonly text: string;
}

/** Changes files of a project, and gives how many changes it made. */
export type ProjectChange = () => number;
