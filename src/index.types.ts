import type { ESLint, Linter } from "eslint";

/** Builds the entries of one config, when a project first reads it. */
export type ConfigBuilder = () => Linter.Config[];

/** A plugin loaded with `require`, which is under `default` when the plugin is an ES module. */
export interface ModuleWithDefault {
  default?: ESLint.Plugin;
}

export type ConfigName =
  | "recommended"
  | "recommended-type-checked"
  | "recommended-extended"
  | "recommended-extended-type-checked"
  | "ai"
  | "typescript"
  | "typescript-extended"
  | "typescript-extended-type-checked"
  | "node"
  | "node-extended"
  | "browser"
  | "react"
  | "react-extended"
  | "jsdoc"
  | "package-json"
  | "css"
  | "json"
  | "html";

/** The configs of this plugin, by name. */
export interface WithConfigs {
  configs: Record<ConfigName, Linter.Config[]>;
}
