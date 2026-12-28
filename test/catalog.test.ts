/** The plugin against the book's catalog and the `ai` catalog: every rule a table names is registered and in the config the table says, with the fix it says, and nothing else is. */
import { compareCodeUnits } from "../src/lib/code-unit-order.ts";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import plugin from "../src/index.ts";
import { BUILT_IN_RULES } from "../src/configs.ts";
import { aiCatalog, catalog, isAiRule, isLanguageRule, rules, rulesOf, tableCells, assertNoFix } from "./plugin-support.ts";
import type { AiRow, RuleEntry, TableRow } from "./catalog.types.ts";

const bookRuleNames = Object.keys(rules).filter((name) => !isAiRule(name) && !isLanguageRule(name));

/** The rows of the catalog's "The rule set at a glance" table. */
function ruleTable(): TableRow[] {
  const section = catalog.slice(catalog.indexOf("## The rule set at a glance"), catalog.indexOf("## Entries"));
  return section.split("\n").filter((line) => /^\| `/.test(line)).map((line) => {
    const [names, , config, , fix] = tableCells(line);
    return { names: Array.from(names.matchAll(/`([^`]+)`/g), (match) => match[1]), config, fix };
  });
}

const BUILT_IN_NAMES = new Set([...Object.keys(BUILT_IN_RULES), "no-unused-vars", "@typescript-eslint/no-unused-vars", "@typescript-eslint/prefer-for-of"]);

/** The rule names in `docs/catalog-ai.md`'s "The rule set at a glance" table, with each row's Entry and Fix cells. */
function aiTable(): AiRow[] {
  const section = aiCatalog.slice(aiCatalog.indexOf("## The rule set at a glance"), aiCatalog.indexOf("## Entries"));
  return section.split("\n").filter((line) => /^\| `/.test(line)).map((line) => {
    const [name, entry, , fix] = tableCells(line);
    return { name: name.replaceAll("`", ""), entry, fix };
  });
}

function assertTypeChecked(name: string, typeChecked: Record<string, unknown>): void {
  assert.ok(rules[name].meta.docs.requiresTypeChecking, `${name} should need type information`);
  assert.ok(Object.hasOwn(typeChecked, `clean-code/${name}`), `${name} is not in recommended-type-checked`);
}

function assertInRecommended(name: string, recommended: Record<string, unknown>): void {
  assert.ok(Object.hasOwn(recommended, `clean-code/${name}`), `${name} is not in recommended`);
  assert.ok(!rules[name].meta.docs.requiresTypeChecking, `${name} needs types but is in recommended`);
}

function assertFixAsTheTableSays(row: TableRow): void {
  assert.match(row.fix, /^(no fix|\*\*fix\*\*.*)$/, `${row.names.join(", ")}: the Fix cell reads "${row.fix}"`);
  for (const name of row.names) assertFixAsTheCellSays(name, row.fix);
}

function assertFixAsTheCellSays(name: string, fix: string): void {
  if (fix === "no fix") assert.equal(rules[name].meta.fixable, undefined, `${name} should have no fix`);
  else if (fix.includes("fix")) assert.equal(rules[name].meta.fixable, "code", `${name} should have a fix`);
}

/** The ai catalog has an `entry` for the row's rule `name`, naming its AI pattern, its harm and its Language basis. */
function assertAiEntry({ name, entry }: RuleEntry): void {
  const start = aiCatalog.indexOf(`\n#### ${entry} · `);
  assert.notEqual(start, -1, `docs/catalog-ai.md has no entry ${entry} for ${name}`);
  const body = aiCatalog.slice(start + 1).split(/\n#{2,4} /, 1)[0];
  assert.match(body, new RegExp(`\\*\\*Rule:\\*\\* \`${name}\``), `${entry} names ${name}`);
  assert.match(body, /\n- \*\*AI pattern:\*\* \S/, `${entry} has an AI pattern line`);
  assert.match(body, /\n- \*\*Harm:\*\* \S/, `${entry} has a Harm line`);
  assert.match(body, /\n- \*\*Language basis:\*\* (universal|JS\/TS-specific)\. \S/, `${entry} has a Language basis line`);
}

describe("the catalog's rule table", () => {
  const customRows = ruleTable().filter((row) => row.names.every((name) => !BUILT_IN_NAMES.has(name)));

  it("every built-in rule in the table is configured", () => {
    const builtIns = ruleTable().flatMap((row) => row.names).filter((name) => BUILT_IN_NAMES.has(name));
    const configured = rulesOf(plugin.configs.recommended);
    for (const name of builtIns) assert.ok(Object.hasOwn(configured, name), `${name} is not in recommended`);
  });

  it("every custom rule in the table is registered, and every registered book rule is in the table", () => {
    const tableNames = new Set(customRows.flatMap((row) => row.names));
    assert.deepEqual([...tableNames].toSorted(compareCodeUnits), bookRuleNames.toSorted(compareCodeUnits));
  });

  it("each custom rule is in the config the table names, and only that one", () => {
    const recommended = rulesOf(plugin.configs.recommended);
    const typeChecked = rulesOf(plugin.configs["recommended-type-checked"]);
    const configByRule = customRows.flatMap((row) => row.names.map((name) => ({ name, config: row.config })));
    for (const { name, config } of configByRule) {
      const key = `clean-code/${name}`;
      if (config === "recommended-type-checked" && !Object.hasOwn(recommended, key)) assertTypeChecked(name, typeChecked);
      else assertInRecommended(name, recommended);
    }
  });

  it("a rule the table marks as fixed has a fix, and a rule marked 'no fix' has none", () => {
    for (const row of customRows) assertFixAsTheTableSays(row);
  });
});

describe("the ai catalog", () => {
  it("lists exactly the registered ai- rules, each with no fix", () => {
    const table = aiTable();
    assert.deepEqual(table.map((row) => row.name).toSorted(compareCodeUnits), Object.keys(rules).filter(isAiRule).toSorted(compareCodeUnits));
    for (const row of table) assertNoFix(row);
  });

  it("each rule has an entry that names the AI pattern, its harm and its Language basis", () => {
    for (const row of aiTable()) assertAiEntry(row);
  });

  it("leaves the book's catalog alone: it names no ai- rule", () => {
    assert.doesNotMatch(catalog, /`ai-/);
  });
});
