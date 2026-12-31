import type { MoveTypesResult } from "./move-types/index.types.ts";

/** What the command line asks for. */
export interface CodemodRequest {
  readonly name: string;
  /** The files and directories to change. Every file of the project when there is none. */
  readonly paths: readonly string[];
  readonly project: string;
  readonly nameInlineTypes: boolean;
  readonly isDryRun: boolean;
}

/** What a codemod did, to print. */
export interface CodemodReport extends MoveTypesResult {
  readonly root: string;
  readonly isDryRun: boolean;
  readonly changed: readonly string[];
}
