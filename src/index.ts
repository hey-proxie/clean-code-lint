/**
 * The ESLint plugin: its rules and its two flat configs.
 *
 * - `recommended`: every custom rule that needs only syntax, and the built-in rules the catalog adds, for
 *   JavaScript, TypeScript, JSX and TSX. TypeScript files are parsed with typescript-eslint's parser, JavaScript with ESLint's own.
 * - `recommended-type-checked`: `recommended`, plus the rules that need type information, with typescript-eslint's
 *   `projectService` turned on.
 * - `recommended-extended`: opt-in, `eslint-plugin-unicorn`'s rules that `docs/catalog-recommended-extended.md` grounds, listed one
 *   by one (ADR 0006). Stack it after `recommended`. `eslint-plugin-unicorn` is an optional peer dependency, loaded only when this
 *   config is read.
 * - `ai`: opt-in and standalone, the five `ai-` rules for the habits of AI-generated code (ADR 0003), with the same parsers as
 *   `recommended`. Stack it after `recommended`, or use it alone.
 * - `typescript`: opt-in, the three `ts-` rules for the TypeScript type system and `eqeqeq` (ADR 0004), on JavaScript and
 *   TypeScript files. Stack it after `recommended`. It needs nothing that `recommended` does not.
 * - `typescript-extended`: opt-in, typescript-eslint's and `eslint-plugin-promise`'s rules that `docs/catalog-typescript.md`
 *   grounds and that need no type information, listed one by one. Stack it after `typescript`. `eslint-plugin-promise` is an
 *   optional peer dependency, loaded only when this config is read.
 * - `typescript-extended-type-checked`: `typescript-extended`, plus the two typescript-eslint rules that need type information,
 *   with `projectService` turned on as in `recommended-type-checked`. Stack it after `typescript`, instead of `typescript-extended`.
 * - `node`: opt-in, the four `node-` rules for Node's event loop and error model (ADR 0004). Stack it after
 *   `recommended`. It needs nothing that `recommended` does not.
 * - `node-extended`: opt-in, the rules of `eslint-plugin-n` and `eslint-plugin-unicorn` that `docs/catalog-node.md` grounds, listed
 *   one by one. Stack it after `node`. Both plugins are optional peer dependencies, loaded only when this config is read, so a project
 *   that does not use `node-extended` does not need them; without them, linting with it fails with a message to install them.
 * - `browser`: opt-in, `eslint-plugin-unicorn`'s rules for code that uses the DOM, which `docs/catalog-browser.md` grounds, listed one
 *   by one. Stack it after `recommended`. `eslint-plugin-unicorn` is loaded only when this config is read.
 * - `react`: opt-in, the two `react-` rules for React components and hooks (ADR 0004), on `.jsx` and `.tsx` files only.
 *   Stack it after `recommended`. It needs nothing that `recommended` does not, and it keeps `recommended`'s 12-line functions.
 * - `react-extended`: opt-in, `eslint-plugin-react-hooks`' and `eslint-plugin-react`'s rules that `docs/catalog-react.md` grounds,
 *   listed one by one. Stack it after `react`. Both plugins are optional peer dependencies, loaded only when this config is read.
 * - `jsdoc`: opt-in, `eslint-plugin-jsdoc`'s rules that `docs/catalog-jsdoc.md` grounds, which check that a doc comment is
 *   well-formed, listed one by one, on JavaScript and TypeScript files, with `no-types` on TypeScript files only, and this plugin's
 *   `jsdoc-names-every-parameter`, which checks that a doc comment names every parameter. Stack it after
 *   `recommended`. `eslint-plugin-jsdoc` is an optional peer dependency, loaded only when this config is read.
 * - `package-json`: opt-in, on `package.json` files only, this plugin's two `package-json-` rules and `eslint-plugin-package-json`'s
 *   rules that `docs/catalog-package-json.md` grounds, listed one by one. `eslint-plugin-package-json` is an optional peer dependency,
 *   loaded only when this config is read. Its parser reads the file.
 */
import { createRequire } from "node:module";
import type { ESLint, Linter, Rule } from "eslint";
import tseslint from "typescript-eslint";
import plugin from "./plugin.ts";
import {
  AI_RULES, AI_TEST_FILE_OFF, ALL_FILES, BUILT_IN_RULES, JSDOC_RULES, JSDOC_SYNTAX_RULES, JSDOC_TS_RULES, JS_UNUSED_VARS, NODE_EXTENDED_RULES, NODE_RULES, PLUGIN_PREFIX, PROMISE_RULES, REACT_FILES, REACT_HOOKS_RULES,
  REACT_HOOK_FILES, REACT_HOOK_TS_FILES, REACT_TS_FILES, REACT_JSX_RULES, REACT_RULES, SYNTAX_RULES, TEST_FILES, TEST_FILE_OFF, TEST_FILE_RULES, TS_FILES, TS_UNUSED_VARS, TYPE_CHECKED_OPTIONS,
  TYPE_CHECKED_RULES, TYPESCRIPT_BUILT_IN_RULES, TYPESCRIPT_ESLINT_RULES, TYPESCRIPT_EXTENDED_RULES, TYPESCRIPT_RULES, TYPESCRIPT_TYPE_CHECKED_RULES, pluginRules,
  pluginSettings, prefixed, prefixedOptions,
} from "./configs.ts";
import { PACKAGE_JSON_FILES, PACKAGE_JSON_RULES, PACKAGE_JSON_SYNTAX_RULES } from "./package-json-rules.ts";
import { oldestNodeOf } from "./lib/node-version.ts";
import { BROWSER_RULES, NODE_UNICORN_RULES, unicornSettings } from "./unicorn-rules.ts";
import type { ConfigBuilder, ConfigName, ModuleWithDefault, WithConfigs } from "./index.types.ts";

const recommended: Linter.Config[] = [
  {
    name: `${PLUGIN_PREFIX}/recommended`,
    files: ALL_FILES,
    plugins: { [PLUGIN_PREFIX]: plugin as unknown as ESLint.Plugin, "@typescript-eslint": tseslint.plugin as unknown as ESLint.Plugin },
    /** JavaScript keeps ESLint's own parser, which reads sloppy-mode code in a CommonJS file as ESLint's defaults say; JSX is on for every file. */
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    rules: { ...BUILT_IN_RULES, ...JS_UNUSED_VARS, ...TYPESCRIPT_ESLINT_RULES, ...prefixed(SYNTAX_RULES) } as unknown as Linter.RulesRecord,
  },
  {
    name: `${PLUGIN_PREFIX}/recommended/typescript`,
    files: TS_FILES,
    languageOptions: { parser: tseslint.parser as Linter.Parser },
    rules: TS_UNUSED_VARS as unknown as Linter.RulesRecord,
  },
  { name: `${PLUGIN_PREFIX}/recommended/tests`, files: TEST_FILES, rules: { ...TEST_FILE_OFF, ...prefixed(TEST_FILE_RULES) } },
];

const recommendedTypeChecked: Linter.Config[] = [
  ...recommended,
  {
    name: `${PLUGIN_PREFIX}/recommended-type-checked`,
    files: TS_FILES,
    languageOptions: { parserOptions: { projectService: true } },
    rules: { ...prefixed(TYPE_CHECKED_RULES), ...prefixedOptions(TYPE_CHECKED_OPTIONS) } as unknown as Linter.RulesRecord,
  },
];

const ai: Linter.Config[] = [
  {
    name: `${PLUGIN_PREFIX}/ai`,
    files: ALL_FILES,
    plugins: { [PLUGIN_PREFIX]: plugin as unknown as ESLint.Plugin },
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    rules: prefixed(AI_RULES),
  },
  { name: `${PLUGIN_PREFIX}/ai/typescript`, files: TS_FILES, languageOptions: { parser: tseslint.parser as Linter.Parser } },
  { name: `${PLUGIN_PREFIX}/ai/tests`, files: TEST_FILES, rules: AI_TEST_FILE_OFF },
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

const node: Linter.Config[] = [
  {
    name: `${PLUGIN_PREFIX}/node`,
    files: ALL_FILES,
    plugins: { [PLUGIN_PREFIX]: plugin as unknown as ESLint.Plugin },
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    rules: prefixed(NODE_RULES),
  },
  { name: `${PLUGIN_PREFIX}/node/typescript`, files: TS_FILES, languageOptions: { parser: tseslint.parser as Linter.Parser } },
];

/**
 * A config that `build` makes once, when it is first read, so the optional peer plugins it loads are required only by a
 * project that uses it.
 */
function builtOnce(build: ConfigBuilder): ConfigBuilder {
  let built: Linter.Config[] | undefined;
  return () => (built ??= build());
}

/**
 * EXT-01 to EXT-11 on every file, from `eslint-plugin-unicorn`, and the rules for newer Node versions that the project ESLint runs
 * in supports.
 */
const recommendedExtended = builtOnce((): Linter.Config[] => {
  const settings = unicornSettings(oldestNodeOf(process.cwd()));
  return [
    {
      name: `${PLUGIN_PREFIX}/recommended-extended`,
      files: ALL_FILES,
      plugins: { unicorn: loadPeerPlugin("eslint-plugin-unicorn", "recommended-extended", Object.keys(settings)) },
      rules: pluginSettings("unicorn", settings) as Linter.RulesRecord,
    },
  ];
});

/** The rule names under `eslint-plugin-n`'s own prefix, `n/`, which the stand-in for a missing plugin must define. */
const N_RULE_NAMES = Object.keys(NODE_EXTENDED_RULES).map((rule) => rule.slice("n/".length));

const nodeExtended = builtOnce((): Linter.Config[] => [
  {
    name: `${PLUGIN_PREFIX}/node-extended`,
    files: ALL_FILES,
    plugins: { n: loadPeerPlugin("eslint-plugin-n", "node-extended", N_RULE_NAMES) },
    rules: NODE_EXTENDED_RULES as unknown as Linter.RulesRecord,
  },
  unicornConfig("node-extended", "node-extended/unicorn", NODE_UNICORN_RULES),
]);

/** BRW-01 to BRW-05 on every file. */
const browser = builtOnce((): Linter.Config[] => [unicornConfig("browser", "browser", Object.values(BROWSER_RULES).flat())]);

/** The entry `entryName` of the config `configName`, which turns on the rules `names` of `eslint-plugin-unicorn` on every file. */
function unicornConfig(configName: string, entryName: string, names: readonly string[]): Linter.Config {
  return {
    name: `${PLUGIN_PREFIX}/${entryName}`,
    files: ALL_FILES,
    plugins: { unicorn: loadPeerPlugin("eslint-plugin-unicorn", configName, names) },
    rules: pluginRules("unicorn", names),
  };
}

/** TS-01, TS-02, TS-03 and TS-13 on TypeScript files. */
function typescriptExtendedTypeScriptConfig(): Linter.Config {
  return {
    name: `${PLUGIN_PREFIX}/typescript-extended`,
    files: TS_FILES,
    plugins: { "@typescript-eslint": tseslint.plugin as unknown as ESLint.Plugin },
    languageOptions: { parser: tseslint.parser as Linter.Parser },
    rules: pluginSettings("@typescript-eslint", TYPESCRIPT_EXTENDED_RULES) as Linter.RulesRecord,
  };
}

/** TS-11 on every file, from `eslint-plugin-promise`. */
function typescriptExtendedPromiseConfig(): Linter.Config {
  return {
    name: `${PLUGIN_PREFIX}/typescript-extended/promise`,
    files: ALL_FILES,
    plugins: { promise: loadPeerPlugin("eslint-plugin-promise", "typescript-extended", PROMISE_RULES) },
    rules: pluginRules("promise", PROMISE_RULES),
  };
}

/**
 * The optional peer plugin `packageName`, required when `configName`, the config that needs it, is first read; `ruleNames`
 * are the rules that config turns on.
 */
function loadPeerPlugin(packageName: string, configName: string, ruleNames: readonly string[]): ESLint.Plugin {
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

function installMessage(packageName: string, configName: string): string {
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

/** TS-01, TS-02, TS-03 and TS-13 on TypeScript files, and TS-11 on every file. */
const typescriptExtended = builtOnce((): Linter.Config[] => [typescriptExtendedTypeScriptConfig(), typescriptExtendedPromiseConfig()]);

/** `typescript-extended`, and TS-10 and TS-16, which need the project service's type information. */
const typescriptExtendedTypeChecked = builtOnce((): Linter.Config[] => [
  ...typescriptExtended(),
  {
    name: `${PLUGIN_PREFIX}/typescript-extended-type-checked`,
    files: TS_FILES,
    languageOptions: { parserOptions: { projectService: true } },
    rules: pluginRules("@typescript-eslint", TYPESCRIPT_TYPE_CHECKED_RULES),
  },
]);

const react: Linter.Config[] = [
  {
    name: `${PLUGIN_PREFIX}/react`,
    files: REACT_FILES,
    plugins: { [PLUGIN_PREFIX]: plugin as unknown as ESLint.Plugin },
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    rules: prefixed(REACT_RULES),
  },
  { name: `${PLUGIN_PREFIX}/react/typescript`, files: REACT_TS_FILES, languageOptions: { parser: tseslint.parser as Linter.Parser } },
];

/** RCT-01 to RCT-03: the hooks rules on components and on `use*` hook files. */
function reactExtendedHooksConfig(): Linter.Config {
  return {
    name: `${PLUGIN_PREFIX}/react-extended/hooks`,
    files: REACT_HOOK_FILES,
    plugins: { "react-hooks": loadPeerPlugin("eslint-plugin-react-hooks", "react-extended", REACT_HOOKS_RULES) },
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    rules: pluginRules("react-hooks", REACT_HOOKS_RULES),
  };
}

/** RCT-04: the list-key rules on `.jsx` and `.tsx` only. */
function reactExtendedJsxConfig(): Linter.Config {
  return {
    name: `${PLUGIN_PREFIX}/react-extended/jsx`,
    files: REACT_FILES,
    plugins: { react: loadPeerPlugin("eslint-plugin-react", "react-extended", REACT_JSX_RULES) },
    rules: pluginRules("react", REACT_JSX_RULES),
  };
}

/** RCT-01 to RCT-04: the hooks rules on components and on `use*` hook files, the list-key rules on `.jsx` and `.tsx` only. */
const reactExtended = builtOnce((): Linter.Config[] => [
  reactExtendedHooksConfig(),
  reactExtendedJsxConfig(),
  { name: `${PLUGIN_PREFIX}/react-extended/typescript`, files: REACT_HOOK_TS_FILES, languageOptions: { parser: tseslint.parser as Linter.Parser } },
]);

/** DOC-01 to DOC-03 and DOC-05 on every file, with `eslint-plugin-jsdoc` loaded for its four rules and this plugin for DOC-05. */
function jsdocAllFilesConfig(): Linter.Config {
  return {
    name: `${PLUGIN_PREFIX}/jsdoc`,
    files: ALL_FILES,
    plugins: { jsdoc: loadPeerPlugin("eslint-plugin-jsdoc", "jsdoc", [...JSDOC_RULES, ...JSDOC_TS_RULES]), [PLUGIN_PREFIX]: plugin as unknown as ESLint.Plugin },
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    rules: { ...pluginRules("jsdoc", JSDOC_RULES), ...prefixed(JSDOC_SYNTAX_RULES) },
  };
}

/** DOC-04 on TypeScript files only, which typescript-eslint's parser reads. */
function jsdocTypeScriptConfig(): Linter.Config {
  return {
    name: `${PLUGIN_PREFIX}/jsdoc/typescript`,
    files: TS_FILES,
    languageOptions: { parser: tseslint.parser as Linter.Parser },
    rules: pluginRules("jsdoc", JSDOC_TS_RULES),
  };
}

/** DOC-01 to DOC-03 and DOC-05 on every file, and DOC-04 on TypeScript files only. */
const jsdoc = builtOnce((): Linter.Config[] => [jsdocAllFilesConfig(), jsdocTypeScriptConfig()]);

/**
 * The parser `peer`, `eslint-plugin-package-json`, brings for JSON files. Without that plugin nothing here can read JSON, so the
 * stand-in fails on the first file with the message that says what to install.
 */
function packageJsonParser(peer: ESLint.Plugin): Linter.Parser {
  const preset = peer.configs?.recommended;
  const parser = preset && "languageOptions" in preset ? preset.languageOptions?.parser : undefined;
  return (parser as Linter.Parser | undefined) ?? { parseForESLint: () => { throw new Error(installMessage("eslint-plugin-package-json", "package-json")); } };
}

/** The rules of PKG-03 to PKG-06, by their names in `eslint-plugin-package-json`. */
const PACKAGE_JSON_PEER_RULES = Object.values(PACKAGE_JSON_RULES).flat();

/** PKG-01 to PKG-06 on every `package.json`. */
const packageJson = builtOnce((): Linter.Config[] => {
  const peer = loadPeerPlugin("eslint-plugin-package-json", "package-json", PACKAGE_JSON_PEER_RULES);
  return [
    {
      name: `${PLUGIN_PREFIX}/package-json`,
      files: PACKAGE_JSON_FILES,
      plugins: { "package-json": peer, [PLUGIN_PREFIX]: plugin as unknown as ESLint.Plugin },
      languageOptions: { parser: packageJsonParser(peer) },
      rules: { ...pluginRules("package-json", PACKAGE_JSON_PEER_RULES), ...prefixed(PACKAGE_JSON_SYNTAX_RULES) },
    },
  ];
});

const configs: Record<ConfigName, Linter.Config[]> = {
  recommended,
  "recommended-type-checked": recommendedTypeChecked,
  /** A getter, so `eslint-plugin-unicorn` is loaded only by a project that reads `recommended-extended`. */
  get "recommended-extended"() {
    return recommendedExtended();
  },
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
  /** A getter, so `eslint-plugin-n` and `eslint-plugin-unicorn` are loaded only by a project that reads `node-extended`. */
  get "node-extended"() {
    return nodeExtended();
  },
  /** A getter, so `eslint-plugin-unicorn` is loaded only by a project that reads `browser`. */
  get browser() {
    return browser();
  },
  react,
  /** A getter, so `eslint-plugin-react-hooks` and `eslint-plugin-react` are loaded only by a project that reads `react-extended`. */
  get "react-extended"() {
    return reactExtended();
  },
  /** A getter, so `eslint-plugin-jsdoc` is loaded only by a project that reads `jsdoc`. */
  get jsdoc() {
    return jsdoc();
  },
  /** A getter, so `eslint-plugin-package-json` is loaded only by a project that reads `package-json`. */
  get "package-json"() {
    return packageJson();
  },
};

const eslintPlugin: ESLint.Plugin & WithConfigs = {
  ...(plugin as unknown as ESLint.Plugin),
  configs,
};

export default eslintPlugin;
