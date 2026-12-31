import type { Project } from "./project.ts";

/** What the command line asks for. */
export interface CodemodRequest {
  readonly name: string;
  /** The files and directories to change. Every file of the project when there is none. */
  readonly paths: readonly string[];
  readonly project: string;
  readonly nameInlineTypes: boolean;
  /** The file that exports `compareCodeUnits`. */
  readonly compareFile?: string;
  /** Globs of the files to leave alone. */
  readonly except: readonly string[];
  readonly isDryRun: boolean;
}

/** What a codemod did. */
export interface CodemodResult {
  /** How many types or names it changed. */
  readonly count: number;
  /** The files left as they were, since the change would cause a type error in them or needs a person. */
  readonly undone: readonly string[];
}

/** Changes the files of a project, given by their paths. */
export type Codemod = (project: Project, files: readonly string[], request: CodemodRequest) => CodemodResult;

/** What a codemod did, to print. */
export interface CodemodReport extends CodemodResult {
  readonly name: string;
  readonly root: string;
  readonly isDryRun: boolean;
  readonly changed: readonly string[];
}
