/**
 * The README lists every rule under the config it is in, with its doc page and whether it fixes.
 */
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

import { borrowedSettings } from "../src/borrowed-rules.ts";
import { PLUGIN_PREFIX, SYNTAX_RULES, TEST_FILE_RULES, TYPE_CHECKED_RULES, TYPESCRIPT_RULES } from "../src/configs.ts";
import plugin from "../src/index.ts";
import { compareCodeUnits } from "../src/lib/code-unit-order.ts";
import { AI_RULES, JSDOC_RULES, JSDOC_SYNTAX_RULES, JSDOC_TS_RULES, NODE_RULES, REACT_RULES } from "../src/opt-in-rules.ts";
import { recommended as oxlintRecommended } from "../src/oxlint.ts";
import { PACKAGE_JSON_SYNTAX_RULES } from "../src/package-json-rules.ts";
import { documentPath, readme, rules, rulesOf, tableCells } from "./plugin-support.ts";
import type { ReadmeRow } from "./readme.types.ts";
import { ROOT } from "./support.ts";

/** The rule names in the README's table under the `heading` section (`### <heading>`), each with its link and its Fix cell. */
function readmeTable(heading: string): ReadmeRow[] {
  const start = readme.indexOf(`\n### ${heading}\n`);
  assert.notEqual(start, -1, `the README has no "### ${heading}" section`);
  const section = readme.slice(start + 1).split(/\n#{2,3} /, 1)[0];
  return section.split("\n").filter((line) => /^\| \[?`/.test(line)).map((line) => {
    const cells = tableCells(line);
    const [, name, link = ""] = /^\[?`([^`]+)`\]?(?:\(([^)]+)\))?/.exec(cells[0]) ?? [];
    return { name, link, fix: cells[2] };
  });
}

describe("the README", () => {
  const SECTIONS = [
    ["In `recommended`", SYNTAX_RULES],
    ["In `recommended`, for test files only", TEST_FILE_RULES],
    ["In `recommended-type-checked` only", TYPE_CHECKED_RULES],
    ["In `ai`", AI_RULES],
    ["In `typescript`", TYPESCRIPT_RULES],
    ["In `node`", NODE_RULES],
    ["In `react`", REACT_RULES],
    ["In `package-json`", PACKAGE_JSON_SYNTAX_RULES],
  ] as const;

  for (const [heading, configured] of SECTIONS) {
    it(`lists exactly the rules of "${heading}", each linked to its doc page, with its fix`, () => {
      const rows = readmeTable(heading);
      assert.deepEqual(rows.map((row) => row.name).toSorted(compareCodeUnits), [...configured].toSorted(compareCodeUnits));
      for (const row of rows) assertLinkedWithItsFix(row);
    });
  }

  it("lists exactly the rules typescript-extended and typescript-extended-type-checked turn on", () => {
    const extended = readmeTable("In `typescript-extended`").map((row) => row.name);
    const extendedRuleNames = Object.keys(rulesOf(plugin.configs["typescript-extended"]));
    assert.deepEqual(extended.toSorted(compareCodeUnits), extendedRuleNames.toSorted(compareCodeUnits));
    const typeChecked = [...extended, ...readmeTable("In `typescript-extended-type-checked`").map((row) => row.name)];
    const typeCheckedRuleNames = Object.keys(rulesOf(plugin.configs["typescript-extended-type-checked"]));
    assert.deepEqual(typeChecked.toSorted(compareCodeUnits), typeCheckedRuleNames.toSorted(compareCodeUnits));
  });

  it("lists exactly the rules node-extended turns on", () => {
    assert.deepEqual(readmeTable("In `node-extended`").map((row) => row.name), Object.keys(rulesOf(plugin.configs["node-extended"])));
  });

  it("lists exactly the rules jsdoc turns on: its own, each linked to its doc page, then eslint-plugin-jsdoc's", () => {
    const rows = readmeTable("In `jsdoc`");
    const own = rows.filter((row) => !row.name.startsWith("jsdoc/"));
    assert.deepEqual(own.map((row) => row.name), [...JSDOC_SYNTAX_RULES]);
    for (const row of own) assertLinkedWithItsFix(row);
    const thirdParty = rows.filter((row) => row.name.startsWith("jsdoc/")).map((row) => row.name);
    assert.deepEqual(thirdParty, [...JSDOC_RULES, ...JSDOC_TS_RULES].map((name) => `jsdoc/${name}`));
    const configured = [...thirdParty, ...JSDOC_SYNTAX_RULES.map((name) => `${PLUGIN_PREFIX}/${name}`)];
    const ruleNames = Object.keys(rulesOf(plugin.configs.jsdoc));
    assert.deepEqual(configured.toSorted(compareCodeUnits), ruleNames.toSorted(compareCodeUnits));
  });

  it("lists exactly the rules react-extended turns on", () => {
    const listed = readmeTable("In `react-extended`").map((row) => row.name).toSorted(compareCodeUnits);
    const ruleNames = Object.keys(rulesOf(plugin.configs["react-extended"]));
    assert.deepEqual(listed, ruleNames.toSorted(compareCodeUnits));
  });

  it("lists exactly the built-in rules recommended turns on", () => {
    const listed = readmeTable("Built-in rules").map((row) => row.name).toSorted(compareCodeUnits);
    const builtIns = Object.keys(rulesOf(plugin.configs.recommended)).filter((name) => !name.startsWith(`${PLUGIN_PREFIX}/`) && !name.startsWith("unicorn/") && !Object.hasOwn(borrowedSettings(), name));
    const expected = builtIns.filter((name) => name !== "@typescript-eslint/no-unused-vars").toSorted(compareCodeUnits);
    assert.deepEqual(listed, expected);
  });

  it("lists the rules recommended takes from other plugins, with their names in Oxlint", () => {
    const listed = readmeTable("In `recommended`, from other plugins").map((row) => row.name);
    assert.deepEqual(listed, Object.keys(borrowedSettings()));
    for (const name of listed) assert.ok(Object.hasOwn(rulesOf(plugin.configs.recommended), name), name);
    const oxlintNames = Object.keys(oxlintRecommended.rules).filter((name) => /^(simple-import-sort|import-x-js|eslint-comments-js)\/|^import\/no-cycle$/.test(name));
    for (const name of oxlintNames) assert.ok(readme.includes(`| \`${name}\` | BAS-`), name);
    assert.equal(oxlintNames.length, listed.length);
  });
});

/** `row` links its rule's doc page, which exists, and its Fix cell says "no" exactly when the rule has no fix. */
function assertLinkedWithItsFix(row: ReadmeRow): void {
  assert.equal(row.link, documentPath(row.name));
  assert.ok(existsSync(path.join(ROOT, row.link)), row.link);
  assert.equal(row.fix === "no", !rules[row.name].meta.fixable, `${row.name}: the README says fix "${row.fix}"`);
}
