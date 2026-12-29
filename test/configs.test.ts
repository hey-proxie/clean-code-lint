/** What `recommended`, `ai` and the TypeScript configs turn on, and that the Oxlint configs match ESLint's. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { Linter } from "eslint";

import { PLUGIN_PREFIX, SYNTAX_RULES, TEST_FILE_RULES, TYPE_CHECKED_RULES, TYPESCRIPT_RULES } from "../src/configs.ts";
import plugin from "../src/index.ts";
import { compareCodeUnits } from "../src/lib/code-unit-order.ts";
import { AI_RULE_PREFIX, PACKAGE_NAME, TYPESCRIPT_RULE_PREFIX } from "../src/lib/define-rule.ts";
import { AI_RULES } from "../src/opt-in-rules.ts";
import * as oxlintModule from "../src/oxlint.ts";
import oxlintConfigs, { ai as oxlintAi, jsdoc as oxlintJsdoc, node as oxlintNode, nodeExtended as oxlintNodeExtended, react as oxlintReact, reactExtended as oxlintReactExtended, recommended as oxlintRecommended, typescript as oxlintTypescript, typescriptExtended as oxlintTypescriptExtended } from "../src/oxlint.ts";
import type { RuleSetting } from "./configs.types.ts";
import { isAiRule, isTypescriptRule, oxlintRulesOf,rules, rulesOf } from "./plugin-support.ts";

/** Each rule setting of each ESLint config, with the config's name. */
function ruleSettings(): RuleSetting[] {
  const configs = Object.entries(plugin.configs as Record<string, Linter.Config[]>);
  return configs.flatMap(([name, config]) => Object.entries(rulesOf(config)).map(([rule, setting]) => ({ name, rule, setting })));
}

function severity(setting: unknown): unknown {
  return Array.isArray(setting) ? setting[0] : setting;
}

describe("the configs", () => {
  it("every rule in every config is an error", () => {
    const enabled = ruleSettings().filter((entry) => severity(entry.setting) !== "off");
    for (const { name, rule, setting } of enabled) {
      assert.equal(severity(setting), "error", `${name}: ${rule}`);
    }
  });

  it("uses the thresholds the book states", () => {
    const configured = plugin.configs.recommended[0].rules as Record<string, unknown[]>;
    assert.deepEqual(configured["max-params"], ["error", { max: 3, countThis: "never" }]);
    assert.deepEqual(configured["max-lines-per-function"], ["error", { max: 12, skipBlankLines: true, skipComments: true }]);
    assert.deepEqual(configured["max-depth"], ["error", { max: 2 }]);
    assert.deepEqual(configured["max-lines"], ["error", { max: 300 }]);
    assert.deepEqual(configured["max-classes-per-file"], ["error", { max: 1 }]);
  });

  it("a program file may have 300 lines and a test file 500, under both linters", () => {
    const linter = new Linter();
    const isTooLong = (filename: string, lines: number): boolean =>
      linter.verify("\n".repeat(lines), plugin.configs.recommended as Linter.Config[], { filename }).some(({ ruleId }) => ruleId === "max-lines");
    assert.deepEqual([isTooLong("invoice.ts", 300), isTooLong("invoice.ts", 301)], [false, true]);
    assert.deepEqual([isTooLong("invoice.test.ts", 500), isTooLong("invoice.test.ts", 501)], [false, true]);
    assert.deepEqual(oxlintRecommended.rules["max-lines"], ["error", { max: 300 }]);
    assert.deepEqual(oxlintRecommended.overrides[0].rules["max-lines"], ["error", { max: 500 }]);
  });

  it("the type-aware rules are in recommended-type-checked and not in recommended or the Oxlint config", () => {
    const recommended = rulesOf(plugin.configs.recommended);
    const oxlint = { ...oxlintRecommended.rules, ...oxlintRecommended.overrides[0].rules };
    for (const name of TYPE_CHECKED_RULES) {
      assert.ok(!Object.hasOwn(recommended, `clean-code/${name}`), name);
      assert.ok(!Object.hasOwn(oxlint, `clean-code/${name}`), name);
    }
  });

  it("ai turns on exactly the ai- rules, and they are in no other config", () => {
    const ai = Object.keys(plugin.configs.ai[0].rules ?? {});
    assert.deepEqual(ai.toSorted(compareCodeUnits), AI_RULES.map((name) => `${PLUGIN_PREFIX}/${name}`).toSorted(compareCodeUnits));
    assert.deepEqual(Object.keys(rules).filter(isAiRule).toSorted(compareCodeUnits), [...AI_RULES].toSorted(compareCodeUnits));
    const others = [
      "recommended", "recommended-type-checked", "typescript", "typescript-extended", "typescript-extended-type-checked", "node", "node-extended", "react", "react-extended", "jsdoc",
    ] as const;
    const configs = others.map((name) => plugin.configs[name]);
    for (const config of configs) {
      assert.deepEqual(Object.keys(rulesOf(config)).filter((name) => name.includes(`/${AI_RULE_PREFIX}`)), []);
    }
    const oxlint = {
      ...oxlintRecommended.rules, ...oxlintRecommended.overrides[0].rules, ...oxlintTypescript.rules, ...oxlintRulesOf(oxlintTypescriptExtended), ...oxlintNode.rules,
      ...oxlintNodeExtended.rules, ...oxlintRulesOf(oxlintReact), ...oxlintRulesOf(oxlintReactExtended), ...oxlintJsdoc.rules,
    };
    assert.deepEqual(Object.keys(oxlint).filter((name) => name.includes(`/${AI_RULE_PREFIX}`)), []);
  });

  it("the Oxlint ai config has the same rules, and the same test-file exemptions, as ESLint's", () => {
    assert.deepEqual(oxlintAi.rules, plugin.configs.ai[0].rules);
    const eslintTests = plugin.configs.ai.find((entry) => entry.name === `${PLUGIN_PREFIX}/ai/tests`);
    assert.deepEqual(oxlintAi.overrides, [{ files: eslintTests?.files, rules: eslintTests?.rules }]);
  });

  it("typescript turns on exactly the ts- rules and eqeqeq \"always\", on every file, and the only other config with them is recommended, in either linter", () => {
    const configured = plugin.configs.typescript.filter((entry) => entry.rules);
    assert.deepEqual(configured.map((entry) => entry.files), [["**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}"]]);
    assert.deepEqual(rulesOf(plugin.configs.typescript), { eqeqeq: ["error", "always"], ...Object.fromEntries(TYPESCRIPT_RULES.map((name) => [`${PLUGIN_PREFIX}/${name}`, "error"])) });
    assert.deepEqual(Object.keys(rules).filter(isTypescriptRule).toSorted(compareCodeUnits), [...TYPESCRIPT_RULES].toSorted(compareCodeUnits));
    for (const recommended of [rulesOf(plugin.configs.recommended), rulesOf(plugin.configs["recommended-type-checked"]), oxlintRecommended.rules]) assert.partialDeepStrictEqual(recommended, rulesOf(plugin.configs.typescript));
    const others = [plugin.configs.ai, plugin.configs.node, plugin.configs["node-extended"], plugin.configs.react, plugin.configs["react-extended"], plugin.configs.jsdoc].map(rulesOf);
    const oxlintOthers = [oxlintAi.rules, oxlintNode.rules, oxlintNodeExtended.rules, oxlintRulesOf(oxlintReact), oxlintRulesOf(oxlintReactExtended), oxlintJsdoc.rules];
    for (const configured of [...others, ...oxlintOthers]) {
      assert.deepEqual(Object.keys(configured).filter((name) => name.includes(`/${TYPESCRIPT_RULE_PREFIX}`) || name === "eqeqeq"), []);
    }
  });

  it("typescript loads no plugin but this one, so it adds no peer dependency beyond typescript-eslint's parser", () => {
    assert.deepEqual(plugin.configs.typescript.flatMap((entry) => Object.keys(entry.plugins ?? {})), [PLUGIN_PREFIX]);
  });

  it("the typescript-extended configs override no rule of recommended or recommended-type-checked", () => {
    const recommendedRules = Object.keys(rulesOf(plugin.configs["recommended-type-checked"]));
    const configs = [plugin.configs["typescript-extended"], plugin.configs["typescript-extended-type-checked"]].map(rulesOf);
    for (const config of [...configs, oxlintRulesOf(oxlintTypescriptExtended)]) {
      assert.deepEqual(Object.keys(config).filter((name) => recommendedRules.includes(name)), []);
    }
  });

  it("the Oxlint typescript config has the same rules as ESLint's, through this plugin's jsPlugins entry", () => {
    assert.deepEqual(oxlintTypescript.rules, plugin.configs.typescript[0].rules);
    assert.deepEqual(oxlintTypescript.jsPlugins, [{ name: PLUGIN_PREFIX, specifier: `${PACKAGE_NAME}/plugin` }]);
  });

  it("typescript-extended turns on TS-02 on TypeScript files, and promise/prefer-catch on every file", () => {
    const byFiles = plugin.configs["typescript-extended"].map((entry) => [entry.files, entry.rules]);
    assert.deepEqual(byFiles, [
      [["**/*.{ts,mts,cts,tsx}"], { "@typescript-eslint/consistent-type-assertions": ["error", { assertionStyle: "never" }] }],
      [["**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}"], { "promise/prefer-catch": "error" }],
    ]);
    assert.deepEqual(plugin.configs["typescript-extended"].flatMap((entry) => Object.keys(entry.plugins ?? {})), ["@typescript-eslint", "promise"]);
    assert.equal(plugin.configs["typescript-extended"], plugin.configs["typescript-extended"], "typescript-extended is built once, like the other configs");
  });

  it("typescript-extended-type-checked is typescript-extended, plus TS-10 and TS-16 with the project service on", () => {
    const typeChecked = plugin.configs["typescript-extended-type-checked"];
    assert.deepEqual(typeChecked.slice(0, -1), plugin.configs["typescript-extended"]);
    const last = typeChecked.at(-1);
    assert.deepEqual(last?.files, ["**/*.{ts,mts,cts,tsx}"]);
    assert.deepEqual(last?.languageOptions, { parserOptions: { projectService: true } });
    assert.deepEqual(last?.rules, { "@typescript-eslint/no-floating-promises": "error", "@typescript-eslint/switch-exhaustiveness-check": "error" });
  });

  it("the Oxlint typescript-extended config runs the same two rules natively, with the same settings and files, and loads no JS plugin", () => {
    assert.deepEqual(oxlintTypescriptExtended, {
      plugins: ["typescript", "promise"],
      rules: { "promise/prefer-catch": "error" },
      overrides: [{
        files: ["**/*.{ts,mts,cts,tsx}"],
        rules: {
          "typescript/consistent-type-assertions": ["error", { assertionStyle: "never" }],
        },
      }],
    });
  });

  it("Oxlint has no typescript-extended-type-checked export, as it has no recommended-type-checked one", () => {
    assert.deepEqual(Object.keys(oxlintConfigs), ["recommended", "ai", "typescript", "typescript-extended", "node", "node-extended", "browser", "react", "react-extended", "tanstack-query", "jsdoc"]);
    assert.deepEqual(Object.keys(oxlintModule).filter((name) => /type.?checked/i.test(name)), []);
  });

  it("the Oxlint config has the same custom rules as ESLint's recommended", () => {
    const eslint = Object.keys(rulesOf(plugin.configs.recommended)).filter((name) => name.startsWith("clean-code/"));
    const oxlint = Object.keys({ ...oxlintRecommended.rules, ...oxlintRecommended.overrides[0].rules }).filter((name) => name.startsWith("clean-code/"));
    assert.deepEqual(oxlint.toSorted(compareCodeUnits), eslint.toSorted(compareCodeUnits));
    assert.equal(eslint.length, SYNTAX_RULES.length + TEST_FILE_RULES.length + TYPESCRIPT_RULES.length);
  });
});
