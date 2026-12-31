/**
 * The Oxlint config: the same rules as ESLint's `recommended`, under Oxlint's names, with this plugin loaded through
 * `jsPlugins`. Use it from `oxlint.config.ts` with `extends: [recommended]`. Rules that need type information are not here:
 * Oxlint's JS plugins have no type information (ADR 0002). `ai` is the opt-in config of the same name in ESLint, used with
 * `extends: [ai]` or `extends: [recommended, ai]`. `typescript` and `typescriptExtended` are the opt-in configs `typescript` and
 * `typescript-extended`, used with `extends: [recommended, typescript, typescriptExtended]`. `typescriptExtended` uses Oxlint's
 * native `typescript` and `promise` plugins and loads no JS plugin. `typescript-extended-type-checked` has no Oxlint export, for
 * the same reason as `recommended-type-checked`. `node` and `nodeExtended` are the opt-in configs `node` and `node-extended`,
 * used with `extends: [recommended, node, nodeExtended]`. `nodeExtended` uses Oxlint's native `node` plugin, and `eslint-plugin-unicorn`.
 * `react` and `reactExtended` are the opt-in configs `react` and `react-extended`, used with
 * `extends: [recommended, react, reactExtended]`, on the same files as in ESLint. `reactExtended` uses Oxlint's native `react`
 * plugin, which has the rules of both `eslint-plugin-react-hooks` and `eslint-plugin-react`, and loads no JS plugin.
 * `jsdoc` is the opt-in config `jsdoc`, used with `extends: [recommended, jsdoc]`. It uses Oxlint's native `jsdoc` plugin, and
 * loads this plugin through `jsPlugins` for its own rule, `jsdoc-names-every-parameter` (DOC-05). The native plugin has
 * `check-tag-names` and `empty-tags` but no `check-param-names` or `no-types`, so those two rules of ESLint's `jsdoc` (DOC-01 and
 * DOC-04) have no Oxlint equivalent.
 */
import { BASIC_TYPESCRIPT_RULES, OXLINT_CORE_NAMES, SHARED_BASIC_RULES, SHARED_TYPESCRIPT_SETTINGS } from "./basic-rules.ts";
import { borrowedSettings } from "./borrowed-rules.ts";
import {
  BUILT_IN_RULES, PLUGIN_PREFIX, pluginRules, pluginSettings, prefixed,
PROMISE_RULES, SYNTAX_RULES, TEST_FILE_LIMITS, TEST_FILE_RULES, TEST_FILES, TS_FILES, TYPESCRIPT_BUILT_IN_RULES, TYPESCRIPT_EXTENDED_RULES,
  TYPESCRIPT_RULES, UNUSED_PARAMETER_OPTIONS, } from "./configs.ts";
import { PACKAGE_NAME } from "./lib/define-rule.ts";
import { oldestNodeOf } from "./lib/node-version.ts";
import {
  AI_RULES, AI_TEST_FILE_OFF, CALLBACK_ERROR_PATTERN, JSDOC_SYNTAX_RULES, NODE_RULES, OXLINT_JSDOC_RULES, QUERY_RULES, REACT_FILES, REACT_HOOK_FILES, REACT_HOOKS_RULES, REACT_JSX_RULES,
REACT_REFRESH_RULES,
  REACT_RULES, } from "./opt-in-rules.ts";
import { BROWSER_RULES, NODE_UNICORN_RULES, OXLINT_NATIVE_BROWSER_DEFAULTS, OXLINT_NATIVE_DEFAULTS, UNICORN_TEST_FILE_OFF, unicornSettings } from "./unicorn-rules.ts";

/**
 * HRM-01 under Oxlint: its `no-unused-vars` covers JavaScript and TypeScript. Its fixes are suggestions, which
 * `--fix-suggestions` applies, and in a check on 2026-11-06 that rewrote `import type { A, B }` and deleted a value import
 * with its side effects. Both fixes are turned off.
 */
const OXLINT_UNUSED_VARS = { "no-unused-vars": ["error", { ...UNUSED_PARAMETER_OPTIONS, fix: { imports: "off", variables: "off" } }] };

/** `eslint-plugin-unicorn` itself, through this package's own entry and under a name that Oxlint does not reserve. */
const UNICORN_JS = { name: "unicorn-js", specifier: `${PACKAGE_NAME}/unicorn` };

/**
 * Oxlint reserves the name `unicorn` for its native copy of `eslint-plugin-unicorn`, which has only some of the rules, so the plugin
 * itself is loaded as `unicorn-js` (ADR 0006), and the native copies that are on by default are turned off. The rules for newer
 * Node versions follow the project Oxlint runs in, as in ESLint.
 */
const oldestNode = oldestNodeOf(process.cwd());

/** typescript-eslint's rules under the names Oxlint's native copies have. */
const BASIC_TYPESCRIPT_NATIVE = Object.fromEntries(Object.entries(BASIC_TYPESCRIPT_RULES).map(([name, setting]) => [OXLINT_CORE_NAMES.has(name) ? name : `typescript/${name}`, setting]));

/** The plugins of `BORROWED_RULES`, each through this package's own entry. */
const BORROWED_JS = [
  { name: "simple-import-sort", specifier: `${PACKAGE_NAME}/import-sort` },
  { name: "import-x-js", specifier: `${PACKAGE_NAME}/import-path` },
  { name: "eslint-comments-js", specifier: `${PACKAGE_NAME}/comments` },
];

/**
 * The names in Oxlint of the plugins whose own names it could take for a native plugin's, and of the one rule that is its native copy:
 * `import/no-cycle` follows imports through its own reading of the project, which a rule loaded through `jsPlugins` cannot.
 */
const BORROWED_NAMES = { "import-x": "import-x-js", "import-x/no-cycle": "import/no-cycle", "@eslint-community/eslint-comments": "eslint-comments-js" };

/** Oxlint's own default plugins, which naming any plugin replaces, and `import` for `import/no-cycle`. */
const NATIVE_PLUGINS = ["typescript", "unicorn", "oxc", "import"];

/** The rules Oxlint turns on by itself with its `import` plugin. ESLint's `recommended` has neither. */
const NATIVE_IMPORT_OFF = { "import/default": "off", "import/namespace": "off" };

export const recommended = {
  plugins: NATIVE_PLUGINS,
  jsPlugins: [{ name: PLUGIN_PREFIX, specifier: `${PACKAGE_NAME}/plugin` }, UNICORN_JS, ...BORROWED_JS],
  rules: {
    ...SHARED_BASIC_RULES,
    ...BUILT_IN_RULES,
    ...OXLINT_UNUSED_VARS,
    "typescript/prefer-for-of": "error",
    ...prefixed(SYNTAX_RULES),
    ...TYPESCRIPT_BUILT_IN_RULES,
    ...prefixed(TYPESCRIPT_RULES),
    ...pluginSettings("unicorn-js", unicornSettings(oldestNode)),
    ...nativeCopiesOff(OXLINT_NATIVE_DEFAULTS),
    ...NATIVE_IMPORT_OFF,
    ...borrowedSettings(BORROWED_NAMES),
  },
  overrides: [
    { files: TEST_FILES, rules: { ...TEST_FILE_LIMITS, ...pluginSettings("unicorn-js", UNICORN_TEST_FILE_OFF), ...prefixed(TEST_FILE_RULES) } },
    { files: TS_FILES, rules: { ...SHARED_TYPESCRIPT_SETTINGS, ...BASIC_TYPESCRIPT_NATIVE } },
  ],
};

/** The setting that turns off Oxlint's native copy of each of the rules `names`. */
function nativeCopiesOff(names: readonly string[]): Record<string, string> {
  return Object.fromEntries(names.map((name) => [`unicorn/${name}`, "off"]));
}

/** BRW-01 to BRW-05, through `jsPlugins` like `recommended`'s. */
export const browser = {
  jsPlugins: [UNICORN_JS],
  rules: { ...pluginRules("unicorn-js", Object.values(BROWSER_RULES).flat()), ...nativeCopiesOff(OXLINT_NATIVE_BROWSER_DEFAULTS) },
};

export const ai = {
  jsPlugins: [{ name: PLUGIN_PREFIX, specifier: `${PACKAGE_NAME}/plugin` }],
  rules: prefixed(AI_RULES),
  overrides: [{ files: TEST_FILES, rules: AI_TEST_FILE_OFF }],
};

export const typescript = {
  jsPlugins: [{ name: PLUGIN_PREFIX, specifier: `${PACKAGE_NAME}/plugin` }],
  rules: { ...TYPESCRIPT_BUILT_IN_RULES, ...prefixed(TYPESCRIPT_RULES) },
};

/**
 * TS-02 under Oxlint's native `typescript` plugin, as `typescript/<name>` with the same options, on
 * TypeScript files; TS-11 under its native `promise` plugin, on every file.
 */
export const typescriptExtended = {
  plugins: ["typescript", "promise"],
  rules: pluginRules("promise", PROMISE_RULES),
  overrides: [{ files: TS_FILES, rules: pluginSettings("typescript", TYPESCRIPT_EXTENDED_RULES) }],
};

export const node = {
  jsPlugins: [{ name: PLUGIN_PREFIX, specifier: `${PACKAGE_NAME}/plugin` }],
  rules: prefixed(NODE_RULES),
};

/**
 * NODE-08 under Oxlint's native `node` plugin: `n/handle-callback-err`, as `node/handle-callback-err`, with the same pattern. NODE-11 to
 * NODE-13 through `jsPlugins`, like `recommended`'s.
 */
export const nodeExtended = {
  plugins: ["node"],
  jsPlugins: [UNICORN_JS],
  rules: { "node/handle-callback-err": ["error", CALLBACK_ERROR_PATTERN], ...pluginRules("unicorn-js", NODE_UNICORN_RULES) },
};

export const react = {
  jsPlugins: [{ name: PLUGIN_PREFIX, specifier: `${PACKAGE_NAME}/plugin` }],
  overrides: [{ files: REACT_FILES, rules: prefixed(REACT_RULES) }],
};

/** RCT-01 to RCT-04 and RCT-12 under Oxlint's native `react` plugin, where the hooks rules are `react/rules-of-hooks` and `react/exhaustive-deps`. */
export const reactExtended = {
  overrides: [
    { files: REACT_HOOK_FILES, plugins: ["react"], rules: pluginRules("react", REACT_HOOKS_RULES) },
    { files: REACT_FILES, plugins: ["react"], rules: { ...pluginRules("react", REACT_JSX_RULES), ...pluginSettings("react", REACT_REFRESH_RULES) } },
  ],
};

/** QRY-01 to QRY-03. The project installs `@tanstack/eslint-plugin-query`, so Oxlint loads it by its own name. */
export const tanstackQuery = {
  jsPlugins: [{ name: "tanstack-query", specifier: "@tanstack/eslint-plugin-query" }],
  rules: pluginRules("tanstack-query", Object.values(QUERY_RULES).flat()),
};

/** DOC-02 and DOC-03 under Oxlint's native `jsdoc` plugin, and DOC-05 through `jsPlugins`, on every file. DOC-01 and DOC-04 are ESLint only. */
export const jsdoc = {
  plugins: ["jsdoc"],
  jsPlugins: [{ name: PLUGIN_PREFIX, specifier: `${PACKAGE_NAME}/plugin` }],
  rules: { ...pluginRules("jsdoc", OXLINT_JSDOC_RULES), ...prefixed(JSDOC_SYNTAX_RULES) },
};

export default { recommended, ai, typescript, "typescript-extended": typescriptExtended, node, "node-extended": nodeExtended, browser, react, "react-extended": reactExtended, "tanstack-query": tanstackQuery, jsdoc };
