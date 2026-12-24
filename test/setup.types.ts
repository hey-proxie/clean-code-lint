import type { Linter } from "eslint";

/** The built package's default export. */
export interface LoadedPlugin {
  configs: Record<string, Linter.Config[]>;
}
