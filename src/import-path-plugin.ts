/** `eslint-plugin-import-x`, as Oxlint loads it through `jsPlugins`. It is this package's dependency, which the project cannot always name. */
import type { ESLint } from "eslint";
import importPath from "eslint-plugin-import-x";

const plugin: ESLint.Plugin = { rules: importPath.rules as unknown as ESLint.Plugin["rules"] };

export default plugin;
