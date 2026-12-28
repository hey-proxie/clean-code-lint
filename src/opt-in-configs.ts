/** The configs a project adds to `recommended` when it needs them. The ones that need an optional peer plugin are functions, so the plugin is loaded only by a project that reads the config. */
import type { ESLint, Linter } from "eslint";
import unicorn from "eslint-plugin-unicorn";
import tseslint from "typescript-eslint";

import { ALL_FILES, PLUGIN_PREFIX, pluginRules, pluginSettings, prefixed,PROMISE_RULES, TEST_FILES, TS_FILES, TYPESCRIPT_EXTENDED_RULES, TYPESCRIPT_TYPE_CHECKED_RULES } from "./configs.ts";
import {
  AI_RULES, AI_TEST_FILE_OFF, JSDOC_RULES, JSDOC_SYNTAX_RULES, JSDOC_TS_RULES, NODE_EXTENDED_RULES, NODE_RULES, REACT_FILES, REACT_HOOK_FILES,
  REACT_HOOK_TS_FILES, REACT_HOOKS_RULES, REACT_JSX_RULES, REACT_REFRESH_RULES, REACT_RULES,
REACT_TS_FILES, } from "./opt-in-rules.ts";
import { ORDER_PREFIX, orderPlugin } from "./package-json-order.ts";
import { PACKAGE_JSON_FILES, PACKAGE_JSON_RULES, PACKAGE_JSON_SETTINGS, PACKAGE_JSON_SYNTAX_RULES } from "./package-json-rules.ts";
import { builtOnce, installMessage, loadPeerPlugin } from "./peer-plugin.ts";
import plugin from "./plugin.ts";
import { BROWSER_RULES, NODE_UNICORN_RULES } from "./unicorn-rules.ts";

export const ai: Linter.Config[] = [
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

export const node: Linter.Config[] = [
  {
    name: `${PLUGIN_PREFIX}/node`,
    files: ALL_FILES,
    plugins: { [PLUGIN_PREFIX]: plugin as unknown as ESLint.Plugin },
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    rules: prefixed(NODE_RULES),
  },
  { name: `${PLUGIN_PREFIX}/node/typescript`, files: TS_FILES, languageOptions: { parser: tseslint.parser as Linter.Parser } },
];

/** The rule names under `eslint-plugin-n`'s own prefix, `n/`, which the stand-in for a missing plugin must define. */
const N_RULE_NAMES = Object.keys(NODE_EXTENDED_RULES).map((rule) => rule.slice("n/".length));

export const nodeExtended = builtOnce((): Linter.Config[] => [
  {
    name: `${PLUGIN_PREFIX}/node-extended`,
    files: ALL_FILES,
    plugins: { n: loadPeerPlugin("eslint-plugin-n", "node-extended", N_RULE_NAMES) },
    rules: NODE_EXTENDED_RULES as unknown as Linter.RulesRecord,
  },
  unicornConfig("node-extended/unicorn", NODE_UNICORN_RULES),
]);

/** BRW-01 to BRW-05 on every file. */
export const browser: Linter.Config[] = [unicornConfig("browser", Object.values(BROWSER_RULES).flat())];

/** The entry `entryName`, which turns on the rules `names` of `eslint-plugin-unicorn` on every file. */
function unicornConfig(entryName: string, names: readonly string[]): Linter.Config {
  return { name: `${PLUGIN_PREFIX}/${entryName}`, files: ALL_FILES, plugins: { unicorn }, rules: pluginRules("unicorn", names) };
}

/** TS-02 on TypeScript files. */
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

/** TS-02 on TypeScript files, and TS-11 on every file. */
export const typescriptExtended = builtOnce((): Linter.Config[] => [typescriptExtendedTypeScriptConfig(), typescriptExtendedPromiseConfig()]);

/** `typescript-extended`, and TS-10 and TS-16, which need the project service's type information. */
export const typescriptExtendedTypeChecked = builtOnce((): Linter.Config[] => [
  ...typescriptExtended(),
  {
    name: `${PLUGIN_PREFIX}/typescript-extended-type-checked`,
    files: TS_FILES,
    languageOptions: { parserOptions: { projectService: true } },
    rules: pluginRules("@typescript-eslint", TYPESCRIPT_TYPE_CHECKED_RULES),
  },
]);

export const react: Linter.Config[] = [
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

/** RCT-04 and RCT-12: the list-key rules and fast refresh, on `.jsx` and `.tsx` only. */
function reactExtendedJsxConfig(): Linter.Config {
  return {
    name: `${PLUGIN_PREFIX}/react-extended/jsx`,
    files: REACT_FILES,
    plugins: {
      react: loadPeerPlugin("eslint-plugin-react", "react-extended", REACT_JSX_RULES),
      "react-refresh": loadPeerPlugin("eslint-plugin-react-refresh", "react-extended", Object.keys(REACT_REFRESH_RULES)),
    },
    rules: { ...pluginRules("react", REACT_JSX_RULES), ...pluginSettings("react-refresh", REACT_REFRESH_RULES) } as Linter.RulesRecord,
  };
}

/** RCT-01 to RCT-04 and RCT-12: the hooks rules on components and on `use*` hook files, the others on `.jsx` and `.tsx` only. */
export const reactExtended = builtOnce((): Linter.Config[] => [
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
export const jsdoc = builtOnce((): Linter.Config[] => [jsdocAllFilesConfig(), jsdocTypeScriptConfig()]);

/**
 * The parser `peer`, `eslint-plugin-package-json`, brings for JSON files. Without that plugin nothing here can read JSON, so the
 * stand-in fails on the first file with the message that says what to install.
 */
function packageJsonParser(peer: ESLint.Plugin): Linter.Parser {
  const preset = peer.configs?.recommended;
  const parser = preset && "languageOptions" in preset ? preset.languageOptions?.parser : undefined;
  return (parser as Linter.Parser | undefined) ?? { parseForESLint: () => { throw new Error(installMessage("eslint-plugin-package-json", "package-json")); } };
}

/** The rules of PKG-03 to PKG-08, by their names in `eslint-plugin-package-json`. */
const PACKAGE_JSON_PEER_RULES = Object.values(PACKAGE_JSON_RULES).flat();

/** PKG-01 to PKG-08 on every `package.json`. */
export const packageJson = builtOnce((): Linter.Config[] => {
  const peer = loadPeerPlugin("eslint-plugin-package-json", "package-json", PACKAGE_JSON_PEER_RULES);
  return [
    {
      name: `${PLUGIN_PREFIX}/package-json`,
      files: PACKAGE_JSON_FILES,
      plugins: { "package-json": peer, [ORDER_PREFIX]: orderPlugin(peer), [PLUGIN_PREFIX]: plugin as unknown as ESLint.Plugin },
      languageOptions: { parser: packageJsonParser(peer) },
      rules: { ...pluginSettings("package-json", PACKAGE_JSON_SETTINGS), [`${ORDER_PREFIX}/order-properties`]: "error", ...prefixed(PACKAGE_JSON_SYNTAX_RULES) } as Linter.RulesRecord,
    },
  ];
});
