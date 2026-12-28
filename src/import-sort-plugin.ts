/** `eslint-plugin-simple-import-sort`, as Oxlint loads it through `jsPlugins`. It is this package's dependency, which the project cannot always name. */
import type { ESLint } from "eslint";
import importSort from "eslint-plugin-simple-import-sort";

const plugin: ESLint.Plugin = { rules: importSort.rules as unknown as ESLint.Plugin["rules"] };

export default plugin;
