/**
 * `eslint-plugin-unicorn`, as Oxlint loads it through `jsPlugins`. It is this package's dependency, not the project's, and a package
 * manager may keep it where the project cannot name it, so Oxlint is given this package's own entry instead.
 */
import type { ESLint } from "eslint";
import unicorn from "eslint-plugin-unicorn";

const plugin: ESLint.Plugin = { rules: unicorn.rules as unknown as ESLint.Plugin["rules"] };

export default plugin;
