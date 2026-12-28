/** What the `node`, `react` and `jsdoc` configs turn on, and that the Oxlint configs match ESLint's. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { PLUGIN_PREFIX } from "../src/configs.ts";
import plugin from "../src/index.ts";
import { compareCodeUnits } from "../src/lib/code-unit-order.ts";
import { JSDOC_RULE_PREFIX, NODE_RULE_PREFIX, PACKAGE_NAME, REACT_RULE_PREFIX } from "../src/lib/define-rule.ts";
import { JSDOC_RULES, JSDOC_SYNTAX_RULES, JSDOC_TS_RULES, NODE_RULES, REACT_RULES } from "../src/opt-in-rules.ts";
import { ai as oxlintAi, jsdoc as oxlintJsdoc, node as oxlintNode, nodeExtended as oxlintNodeExtended, react as oxlintReact, reactExtended as oxlintReactExtended, recommended as oxlintRecommended, typescript as oxlintTypescript, typescriptExtended as oxlintTypescriptExtended } from "../src/oxlint.ts";
import { isNodeRule, isReactRule, oxlintRulesOf,rules, rulesOf } from "./plugin-support.ts";

describe("the configs", () => {
  it("node turns on exactly the node- rules, and they are in no other config of either linter", () => {
    const ruleNames = Object.keys(rulesOf(plugin.configs.node));
    assert.deepEqual(ruleNames.toSorted(compareCodeUnits), NODE_RULES.map((name) => `${PLUGIN_PREFIX}/${name}`).toSorted(compareCodeUnits));
    assert.deepEqual(Object.keys(rules).filter(isNodeRule).toSorted(compareCodeUnits), [...NODE_RULES].toSorted(compareCodeUnits));
    const others = [plugin.configs.recommended, plugin.configs["recommended-type-checked"], plugin.configs.ai, plugin.configs.typescript, plugin.configs["typescript-extended"], plugin.configs["typescript-extended-type-checked"], plugin.configs["node-extended"], plugin.configs.react, plugin.configs["react-extended"], plugin.configs.jsdoc].map(rulesOf);
    const oxlintOthers = [{ ...oxlintRecommended.rules, ...oxlintRecommended.overrides[0].rules }, oxlintAi.rules, oxlintTypescript.rules, oxlintRulesOf(oxlintTypescriptExtended), oxlintNodeExtended.rules, oxlintRulesOf(oxlintReact), oxlintRulesOf(oxlintReactExtended), oxlintJsdoc.rules];
    for (const configured of [...others, ...oxlintOthers]) {
      assert.deepEqual(Object.keys(configured).filter((name) => name.includes(`/${NODE_RULE_PREFIX}`)), []);
    }
  });

  it("the Oxlint node config has the same rules as ESLint's, through this plugin's jsPlugins entry", () => {
    assert.deepEqual(oxlintNode.rules, plugin.configs.node[0].rules);
    assert.deepEqual(oxlintNode.jsPlugins, [{ name: PLUGIN_PREFIX, specifier: `${PACKAGE_NAME}/plugin` }]);
  });

  it("node loads no plugin but this one, so it adds no peer dependency", () => {
    const plugins = plugin.configs.node.flatMap((entry) => Object.keys(entry.plugins ?? {}));
    assert.deepEqual(plugins, [PLUGIN_PREFIX]);
  });

  it("node-extended turns on n/handle-callback-err with ^(err|error)$, and leaves out n/no-process-exit and n/no-sync, and three unicorn rules", () => {
    const configured = rulesOf(plugin.configs["node-extended"]);
    assert.deepEqual(configured, {
      "n/handle-callback-err": ["error", "^(err|error)$"],
      "unicorn/no-new-buffer": "error", "unicorn/prefer-import-meta-properties": "error", "unicorn/prefer-node-protocol": "error",
    });
    assert.deepEqual(plugin.configs["node-extended"].flatMap((entry) => Object.keys(entry.plugins ?? {})), ["n", "unicorn"]);
    assert.deepEqual(plugin.configs["node-extended"][0].files, plugin.configs.node[0].files);
    assert.equal(plugin.configs["node-extended"], plugin.configs["node-extended"], "node-extended is built once, like the other configs");
  });

  it("the Oxlint node-extended config runs the callback rule natively, with the same pattern, and the others through jsPlugins", () => {
    assert.deepEqual(oxlintNodeExtended, {
      plugins: ["node"],
      jsPlugins: [{ name: "unicorn-js", specifier: "@hey-proxie/clean-code-lint/unicorn" }],
      rules: {
        "node/handle-callback-err": ["error", "^(err|error)$"],
        "unicorn-js/no-new-buffer": "error", "unicorn-js/prefer-import-meta-properties": "error", "unicorn-js/prefer-node-protocol": "error",
      },
    });
  });

  it("react turns on exactly the react- rules, on .jsx and .tsx files only, and they are in no other config of either linter", () => {
    const configured = plugin.configs.react.filter((entry) => entry.rules);
    assert.deepEqual(configured.map((entry) => entry.files), [["**/*.{jsx,tsx}"]]);
    const ruleNames = Object.keys(rulesOf(plugin.configs.react));
    assert.deepEqual(ruleNames.toSorted(compareCodeUnits), REACT_RULES.map((name) => `${PLUGIN_PREFIX}/${name}`).toSorted(compareCodeUnits));
    assert.deepEqual(Object.keys(rules).filter(isReactRule).toSorted(compareCodeUnits), [...REACT_RULES].toSorted(compareCodeUnits));
    const others = [plugin.configs.recommended, plugin.configs["recommended-type-checked"], plugin.configs.ai, plugin.configs.typescript, plugin.configs["typescript-extended"], plugin.configs["typescript-extended-type-checked"], plugin.configs.node, plugin.configs["node-extended"], plugin.configs["react-extended"], plugin.configs.jsdoc].map(rulesOf);
    const oxlintOthers = [{ ...oxlintRecommended.rules, ...oxlintRecommended.overrides[0].rules }, oxlintAi.rules, oxlintTypescript.rules, oxlintRulesOf(oxlintTypescriptExtended), oxlintNode.rules, oxlintNodeExtended.rules, oxlintRulesOf(oxlintReactExtended), oxlintJsdoc.rules];
    for (const rulesConfigured of [...others, ...oxlintOthers]) {
      assert.deepEqual(Object.keys(rulesConfigured).filter((name) => name.includes(`/${REACT_RULE_PREFIX}`)), []);
    }
  });

  it("react overrides no rule of recommended, so max-lines-per-function keeps its 12 lines on components and hooks", () => {
    const recommendedRules = Object.keys(rulesOf(plugin.configs.recommended));
    for (const config of [rulesOf(plugin.configs.react), rulesOf(plugin.configs["react-extended"]), oxlintRulesOf(oxlintReact), oxlintRulesOf(oxlintReactExtended)]) {
      assert.deepEqual(Object.keys(config).filter((name) => recommendedRules.includes(name)), []);
    }
  });

  it("the Oxlint react config has the same rules as ESLint's, on the same files, through this plugin's jsPlugins entry", () => {
    assert.deepEqual(oxlintReact.overrides, [{ files: plugin.configs.react[0].files, rules: plugin.configs.react[0].rules }]);
    assert.deepEqual(oxlintReact.jsPlugins, [{ name: PLUGIN_PREFIX, specifier: `${PACKAGE_NAME}/plugin` }]);
  });

  it("react loads no plugin but this one, so it adds no peer dependency", () => {
    assert.deepEqual(plugin.configs.react.flatMap((entry) => Object.keys(entry.plugins ?? {})), [PLUGIN_PREFIX]);
  });

  it("react-extended turns on the hooks rules on components and use* hook files, and the list-key and fast refresh rules on .jsx and .tsx only", () => {
    const byFiles = plugin.configs["react-extended"].filter((entry) => entry.rules).map((entry) => [entry.files, entry.rules]);
    assert.deepEqual(byFiles, [
      [["**/*.{jsx,tsx}", "**/use*.{js,ts}"], { "react-hooks/rules-of-hooks": "error", "react-hooks/exhaustive-deps": "error" }],
      [["**/*.{jsx,tsx}"], { "react/jsx-key": "error", "react/no-array-index-key": "error", "react-refresh/only-export-components": ["error", { allowConstantExport: true }] }],
    ]);
    assert.deepEqual(plugin.configs["react-extended"].flatMap((entry) => Object.keys(entry.plugins ?? {})), ["react-hooks", "react", "react-refresh"]);
    assert.equal(plugin.configs["react-extended"], plugin.configs["react-extended"], "react-extended is built once, like the other configs");
  });

  it("the Oxlint react-extended config runs the same rules natively, on the same files, and loads no JS plugin", () => {
    assert.deepEqual(oxlintReactExtended, {
      overrides: [
        { files: ["**/*.{jsx,tsx}", "**/use*.{js,ts}"], plugins: ["react"], rules: { "react/rules-of-hooks": "error", "react/exhaustive-deps": "error" } },
        { files: ["**/*.{jsx,tsx}"], plugins: ["react"], rules: { "react/jsx-key": "error", "react/no-array-index-key": "error", "react/only-export-components": ["error", { allowConstantExport: true }] } },
      ],
    });
  });

  it("jsdoc turns on check-param-names, check-tag-names, empty-tags and jsdoc-names-every-parameter on every file, and no-types on TypeScript files only", () => {
    const byFiles = plugin.configs.jsdoc.map((entry) => [entry.files, entry.rules]);
    assert.deepEqual(byFiles, [
      [["**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}"], {
        "jsdoc/check-param-names": "error", "jsdoc/check-tag-names": "error", "jsdoc/empty-tags": "error", "clean-code/jsdoc-names-every-parameter": "error",
      }],
      [["**/*.{ts,mts,cts,tsx}"], { "jsdoc/no-types": "error" }],
    ]);
    assert.deepEqual(plugin.configs.jsdoc.flatMap((entry) => Object.keys(entry.plugins ?? {})), ["jsdoc", PLUGIN_PREFIX]);
    assert.equal(plugin.configs.jsdoc[1].languageOptions?.parser, plugin.configs.typescript[1].languageOptions?.parser, "TypeScript files get typescript-eslint's parser");
    assert.equal(plugin.configs.jsdoc, plugin.configs.jsdoc, "jsdoc is built once, like the other configs");
  });

  it("jsdoc's rules are in no other config of either linter, and it overrides no rule of recommended", () => {
    const jsdocRules = [...[...JSDOC_RULES, ...JSDOC_TS_RULES].map((name) => `jsdoc/${name}`), ...JSDOC_SYNTAX_RULES.map((name) => `${PLUGIN_PREFIX}/${name}`)];
    const ruleNames = Object.keys(rulesOf(plugin.configs.jsdoc));
    assert.deepEqual(ruleNames.toSorted(compareCodeUnits), [...jsdocRules].toSorted(compareCodeUnits));
    const others = [
      "recommended", "recommended-type-checked", "ai", "typescript", "typescript-extended", "typescript-extended-type-checked", "node", "node-extended", "react", "react-extended",
    ] as const;
    const oxlintOthers = [
      { ...oxlintRecommended.rules, ...oxlintRecommended.overrides[0].rules }, oxlintAi.rules, oxlintTypescript.rules, oxlintRulesOf(oxlintTypescriptExtended), oxlintNode.rules,
      oxlintNodeExtended.rules, oxlintRulesOf(oxlintReact), oxlintRulesOf(oxlintReactExtended),
    ];
    for (const configured of [...others.map((name) => rulesOf(plugin.configs[name])), ...oxlintOthers]) {
      assert.deepEqual(Object.keys(configured).filter((name) => name.startsWith("jsdoc/") || name.includes(`/${JSDOC_RULE_PREFIX}`)), []);
    }
  });

  it("the Oxlint jsdoc config runs check-tag-names and empty-tags natively, and jsdoc-names-every-parameter through this plugin's jsPlugins entry", () => {
    assert.deepEqual(oxlintJsdoc, {
      plugins: ["jsdoc"],
      jsPlugins: [{ name: PLUGIN_PREFIX, specifier: `${PACKAGE_NAME}/plugin` }],
      rules: { "jsdoc/check-tag-names": "error", "jsdoc/empty-tags": "error", "clean-code/jsdoc-names-every-parameter": "error" },
    });
  });
});
