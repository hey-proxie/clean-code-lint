/**
 * The optional peer plugins: each is loaded when a config that needs it is first read, and a missing one is replaced by a stand-in
 * whose use says what to install.
 */
import { createRequire } from "node:module";

import type { ESLint, Linter, Rule } from "eslint";

import type { ConfigBuilder, ModuleWithDefault } from "./index.types.ts";

/**
 * A config that `build` makes once, when it is first read, so the optional peer plugins it loads are required only by a
 * project that uses it.
 */
export function builtOnce(build: ConfigBuilder): ConfigBuilder {
  let built: Linter.Config[] | undefined;
  return () => (built ??= build());
}

/**
 * The optional peer plugin `packageName`, required when `configName`, the config that needs it, is first read; `ruleNames`
 * are the rules that config turns on.
 */
export function loadPeerPlugin(packageName: string, configName: string, ruleNames: readonly string[]): ESLint.Plugin {
  try {
    const loaded = createRequire(import.meta.url)(packageName) as ESLint.Plugin & ModuleWithDefault;
    return loaded.default ?? loaded;
  } catch (error) {
    return missingPeerPlugin(packageName, ruleNames, missingPeerRule(packageName, configName, error));
  }
}

/**
 * The stand-in for every rule of a missing peer plugin: it fails when it is created, saying that the `configName` config
 * needs `packageName` installed, with the load error as its `cause`.
 */
function missingPeerRule(packageName: string, configName: string, cause: unknown): Rule.RuleModule {
  return {
    meta: { schema: false },
    create() {
      throw new Error(installMessage(packageName, configName), { cause });
    },
  };
}

/** What to install when the `configName` config needs `packageName` and it is missing. */
export function installMessage(packageName: string, configName: string): string {
  return `The ${configName} config needs ${packageName}: npm install --save-dev ${packageName}`;
}

/** The stand-ins made so far, by package. */
const standIns = new Map<string, ESLint.Plugin>();

/**
 * Stands in for `packageName`, an optional peer plugin that is not installed, with `missing` as each of its `ruleNames`.
 * Reading the config, or listing every config, still works; linting with the config that needs it fails, at its first
 * file, with a message that says what to install. Configs that need the same package share one stand-in, because ESLint
 * refuses two different plugins under one name.
 */
function missingPeerPlugin(packageName: string, ruleNames: readonly string[], missing: Rule.RuleModule): ESLint.Plugin {
  const standIn = standIns.get(packageName) ?? { meta: { name: `${packageName} (not installed)` }, rules: {} };
  standIns.set(packageName, standIn);
  Object.assign(standIn.rules ?? {}, Object.fromEntries(ruleNames.map((name) => [name, missing])));
  return standIn;
}
