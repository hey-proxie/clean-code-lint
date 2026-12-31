import type { ModuleFiles } from "./index.types.ts";

/** The names of the types that moved, and the two files they moved between. */
export interface MovedTypes {
  readonly module: ModuleFiles;
  readonly moved: ReadonlySet<string>;
}
