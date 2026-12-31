/**
 * The ESLint plugin: its rules and its two flat configs.
 *
 * - `recommended`: every custom rule that needs only syntax, the built-in rules the catalog adds, `typescript`, and the rules of
 *   `eslint-plugin-unicorn` that `docs/catalog-unicorn.md` grounds, listed one by one (ADR 0006, ADR 0007), for JavaScript, TypeScript,
 *   JSX and TSX. TypeScript files are parsed with typescript-eslint's parser, JavaScript with ESLint's own.
 * - `recommended-type-checked`: `recommended`, plus the rules that need type information, with typescript-eslint's
 *   `projectService` turned on.
 * - `ai`: opt-in and standalone, the five `ai-` rules for the habits of AI-generated code (ADR 0003), with the same parsers as
 *   `recommended`. Stack it after `recommended`, or use it alone.
 * - `typescript`: the `ts-` rules for the TypeScript type system and `eqeqeq` (ADR 0004), on JavaScript and
 *   TypeScript files. `recommended` includes it, so it is for a project that wants these rules alone.
 * - `typescript-extended`: opt-in, typescript-eslint's and `eslint-plugin-promise`'s rules that `docs/catalog-typescript.md`
 *   grounds and that need no type information, listed one by one. Stack it after `recommended`. `eslint-plugin-promise` is an
 *   optional peer dependency, loaded only when this config is read.
 * - `typescript-extended-type-checked`: `typescript-extended`, plus the two typescript-eslint rules that need type information,
 *   with `projectService` turned on as in `recommended-type-checked`. Stack it after `recommended`, instead of `typescript-extended`.
 * - `node`: opt-in, the four `node-` rules for Node's event loop and error model (ADR 0004). Stack it after
 *   `recommended`. It needs nothing that `recommended` does not.
 * - `node-extended`: opt-in, the rules of `eslint-plugin-n` and `eslint-plugin-unicorn` that `docs/catalog-node.md` grounds, listed
 *   one by one. Stack it after `node`. `eslint-plugin-n` is an optional peer dependency, loaded only when this config is read, so a
 *   project that does not use `node-extended` does not need it; without it, linting with it fails with a message to install it.
 * - `browser`: opt-in, `eslint-plugin-unicorn`'s rules for code that uses the DOM, which `docs/catalog-browser.md` grounds, listed one
 *   by one. Stack it after `recommended`.
 * - `react`: opt-in, the two `react-` rules for React components and hooks (ADR 0004), on `.jsx` and `.tsx` files only.
 *   Stack it after `recommended`. It needs nothing that `recommended` does not, and it keeps `recommended`'s 12-line functions.
 * - `react-extended`: opt-in, `eslint-plugin-react-hooks`' and `eslint-plugin-react`'s rules that `docs/catalog-react.md` grounds,
 *   listed one by one. Stack it after `react`. Both plugins are optional peer dependencies, loaded only when this config is read.
 * - `tanstack-query`: opt-in, `@tanstack/eslint-plugin-query`'s rules that `docs/catalog-tanstack-query.md` grounds, listed one by one.
 * - `jsdoc`: opt-in, `eslint-plugin-jsdoc`'s rules that `docs/catalog-jsdoc.md` grounds, which check that a doc comment is
 *   well-formed, listed one by one, on JavaScript and TypeScript files, with `no-types` on TypeScript files only, and this plugin's
 *   `jsdoc-names-every-parameter`, which checks that a doc comment names every parameter. Stack it after
 *   `recommended`. `eslint-plugin-jsdoc` is an optional peer dependency, loaded only when this config is read.
 * - `package-json`: opt-in, on `package.json` files only, this plugin's two `package-json-` rules and `eslint-plugin-package-json`'s
 *   rules that `docs/catalog-package-json.md` grounds, listed one by one. `eslint-plugin-package-json` is an optional peer dependency,
 *   loaded only when this config is read. Its parser reads the file.
 * - `css`, `json`, `html` and `markdown`: opt-in, on files of that kind only, the rules of `@eslint/css`, `@eslint/json`,
 *   `@html-eslint/eslint-plugin`, `@eslint/markdown` and `eslint-plugin-unicorn` that `docs/catalog-files.md` grounds, listed one by one. The plugins are optional peer dependencies,
 *   each loaded only when a config that needs it is read.
 */
import eslintComments from "@eslint-community/eslint-plugin-eslint-comments";
import type { ESLint, Linter } from "eslint";
import importPath from "eslint-plugin-import-x";
import importSort from "eslint-plugin-simple-import-sort";
import unicorn from "eslint-plugin-unicorn";
import tseslint from "typescript-eslint";

import { BASIC_TYPESCRIPT_RULES, coreRules,ESLINT_ONLY_BASIC_RULES, ESLINT_ONLY_COMPILER_RULES, SHARED_BASIC_RULES, SHARED_TYPESCRIPT_SETTINGS } from "./basic-rules.ts";
import { borrowedSettings } from "./borrowed-rules.ts";
import {
  ALL_FILES, BUILT_IN_RULES, JS_UNUSED_VARS, PLUGIN_PREFIX, pluginRules, pluginSettings, prefixed, prefixedOptions,
SYNTAX_RULES, TEST_FILE_LIMITS, TEST_FILE_RULES, TEST_FILES, TS_FILES, TS_UNUSED_VARS, TYPE_CHECKED_OPTIONS,
  TYPE_CHECKED_RULES, TYPESCRIPT_BUILT_IN_RULES, TYPESCRIPT_ESLINT_RULES, TYPESCRIPT_RULES, } from "./configs.ts";
import { css, html, json, markdown } from "./file-configs.ts";
import { IMPORT_PATH_SETTINGS } from "./import-path-settings.ts";
import type { ConfigName, WithConfigs } from "./index.types.ts";
import { oldestNodeOf } from "./lib/node-version.ts";
import { ai, browser, jsdoc, node, nodeExtended, packageJson, react, reactExtended, typescriptExtended, typescriptExtendedTypeChecked } from "./opt-in-configs.ts";
import plugin from "./plugin.ts";
import { tanstackQuery } from "./query-config.ts";
import { UNICORN_TEST_FILE_OFF, UNICORN_TYPE_CHECKED_RULES, unicornSettings } from "./unicorn-rules.ts";

/** The rules of `docs/catalog.md`, on every file, with the test rules on test files. */
const core: Linter.Config[] = [
  {
    name: `${PLUGIN_PREFIX}/recommended`,
    files: ALL_FILES,
    plugins: { [PLUGIN_PREFIX]: plugin as unknown as ESLint.Plugin, "@typescript-eslint": tseslint.plugin as unknown as ESLint.Plugin },
    /** JavaScript keeps ESLint's own parser, which reads sloppy-mode code in a CommonJS file as ESLint's defaults say; JSX is on for every file. */
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    rules: { ...SHARED_BASIC_RULES, ...coreRules([...ESLINT_ONLY_BASIC_RULES, ...ESLINT_ONLY_COMPILER_RULES]), ...BUILT_IN_RULES, ...JS_UNUSED_VARS, ...TYPESCRIPT_ESLINT_RULES, ...prefixed(SYNTAX_RULES) } as unknown as Linter.RulesRecord,
  },
  {
    name: `${PLUGIN_PREFIX}/recommended/typescript`,
    files: TS_FILES,
    languageOptions: { parser: tseslint.parser as Linter.Parser },
    rules: {
      ...SHARED_TYPESCRIPT_SETTINGS, ...coreRules(ESLINT_ONLY_COMPILER_RULES, "off"), ...TS_UNUSED_VARS, ...pluginSettings("@typescript-eslint", BASIC_TYPESCRIPT_RULES),
    } as unknown as Linter.RulesRecord,
  },
  { name: `${PLUGIN_PREFIX}/recommended/tests`, files: TEST_FILES, rules: { ...TEST_FILE_LIMITS, ...prefixed(TEST_FILE_RULES) } },
];

const typescript: Linter.Config[] = [
  {
    name: `${PLUGIN_PREFIX}/typescript`,
    files: ALL_FILES,
    plugins: { [PLUGIN_PREFIX]: plugin as unknown as ESLint.Plugin },
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    rules: { ...TYPESCRIPT_BUILT_IN_RULES, ...prefixed(TYPESCRIPT_RULES) } as unknown as Linter.RulesRecord,
  },
  { name: `${PLUGIN_PREFIX}/typescript/typescript`, files: TS_FILES, languageOptions: { parser: tseslint.parser as Linter.Parser } },
];

const oldestNode = oldestNodeOf(process.cwd());

/**
 * EXT-01 to EXT-12 on every file, from `eslint-plugin-unicorn`, and the rules for newer Node versions that the project ESLint runs
 * in supports.
 */
const unicornEntry: Linter.Config = {
  name: `${PLUGIN_PREFIX}/recommended/unicorn`,
  files: ALL_FILES,
  plugins: { unicorn },
  rules: pluginSettings("unicorn", unicornSettings(oldestNode)) as Linter.RulesRecord,
};

const unicornTestEntry: Linter.Config = {
  name: `${PLUGIN_PREFIX}/recommended/unicorn-tests`,
  files: TEST_FILES,
  rules: pluginSettings("unicorn", UNICORN_TEST_FILE_OFF) as Linter.RulesRecord,
};

/** BAS-13 to BAS-16 on every file, from the small plugins this package brings. */
const borrowedEntry: Linter.Config = {
  name: `${PLUGIN_PREFIX}/recommended/borrowed`,
  files: ALL_FILES,
  plugins: { "simple-import-sort": importSort, "import-x": importPath as unknown as ESLint.Plugin, "@eslint-community/eslint-comments": eslintComments },
  settings: IMPORT_PATH_SETTINGS,
  rules: borrowedSettings() as Linter.RulesRecord,
};

const recommended: Linter.Config[] = [...core, ...typescript, unicornEntry, unicornTestEntry, borrowedEntry];

/** `recommended`, and the rules of this plugin and of `eslint-plugin-unicorn` that need the project service's type information. */
const recommendedTypeChecked: Linter.Config[] = [
  ...recommended,
  {
    name: `${PLUGIN_PREFIX}/recommended-type-checked`,
    files: TS_FILES,
    languageOptions: { parserOptions: { projectService: true } },
    rules: { ...prefixed(TYPE_CHECKED_RULES), ...prefixedOptions(TYPE_CHECKED_OPTIONS), ...pluginRules("unicorn", UNICORN_TYPE_CHECKED_RULES) } as unknown as Linter.RulesRecord,
  },
];

const configs: Record<ConfigName, Linter.Config[]> = {
  recommended,
  "recommended-type-checked": recommendedTypeChecked,
  ai,
  typescript,
  /** A getter, so `eslint-plugin-promise` is loaded only by a project that reads `typescript-extended`. */
  get "typescript-extended"() {
    return typescriptExtended();
  },
  /** A getter, for the same reason as `typescript-extended`'s. */
  get "typescript-extended-type-checked"() {
    return typescriptExtendedTypeChecked();
  },
  node,
  /** A getter, so `eslint-plugin-n` is loaded only by a project that reads `node-extended`. */
  get "node-extended"() {
    return nodeExtended();
  },
  browser,
  react,
  /** A getter, so `eslint-plugin-react-hooks` and `eslint-plugin-react` are loaded only by a project that reads `react-extended`. */
  get "react-extended"() {
    return reactExtended();
  },
  /** A getter, so `@tanstack/eslint-plugin-query` is loaded only by a project that reads `tanstack-query`. */
  get "tanstack-query"() {
    return tanstackQuery();
  },
  /** A getter, so `eslint-plugin-jsdoc` is loaded only by a project that reads `jsdoc`. */
  get jsdoc() {
    return jsdoc();
  },
  /** A getter, so `eslint-plugin-package-json` is loaded only by a project that reads `package-json`. */
  get "package-json"() {
    return packageJson();
  },
  /** A getter, so the plugins `css` needs are loaded only by a project that reads it. */
  get css() {
    return css();
  },
  /** A getter, so the plugins `json` needs are loaded only by a project that reads it. */
  get json() {
    return json();
  },
  /** A getter, so the plugins `html` needs are loaded only by a project that reads it. */
  get html() {
    return html();
  },
  /** A getter, so the plugin `markdown` needs is loaded only by a project that reads it. */
  get markdown() {
    return markdown();
  },
};

const eslintPlugin: ESLint.Plugin & WithConfigs = {
  ...(plugin as unknown as ESLint.Plugin),
  configs,
};

export default eslintPlugin;
