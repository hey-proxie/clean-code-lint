/** `docs/catalog-unicorn.md` against the configs: it places every rule of the installed `eslint-plugin-unicorn` once, and names the ones that are on, those for newer Node versions included. */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { describe, it } from "node:test";

import unicorn from "eslint-plugin-unicorn";

import plugin from "../src/index.ts";
import { compareCodeUnits } from "../src/lib/code-unit-order.ts";
import { BROWSER_RULES, NEWER_NODE_RULES, NODE_UNICORN_RULES, UNICORN_RULES, UNICORN_SETTINGS, UNICORN_TYPE_CHECKED_RULES, unicornSettings } from "../src/unicorn-rules.ts";
import { readme, rulesOf, tableCells,unicornCatalog } from "./plugin-support.ts";
import { workDirectory } from "./support.ts";
import { row, unicornNames } from "./unicorn-rules.support.ts";

/** The part of the catalog from the heading `start` to the heading `end`. */
function catalogPart(start: string, end: string): string {
  return unicornCatalog.slice(unicornCatalog.indexOf(`\n${start}`), unicornCatalog.indexOf(`\n${end}`));
}

/** The rule in the first cell of each table row of `text`. */
function firstCells(text: string): string[] {
  return text.split("\n").filter((line) => line.startsWith("| `unicorn/")).flatMap((line) => unicornNames(tableCells(line)[0]));
}

const NODE_24_RULES = [...NEWER_NODE_RULES["24.0.0"]];

const NODE_26_RULES = [...NODE_24_RULES, ...NEWER_NODE_RULES["26.0.0"]];

/** The rules for newer Node versions that `settings` turns on. */
function newerRulesIn(settings: Record<string, unknown>): string[] {
  return Object.keys(settings).filter((name) => !Object.hasOwn(UNICORN_SETTINGS, name));
}

/** Prints the names of the rules in the `recommended` config of each linter. */
const PRINT_RULES = `
import cleanCode from "@hey-proxie/clean-code-lint";
import { recommended } from "@hey-proxie/clean-code-lint/oxlint";
const eslint = Object.assign({}, ...cleanCode.configs.recommended.map((entry) => entry.rules));
console.log(JSON.stringify([eslint, recommended.rules].map((rules) => Object.keys(rules))));
`;

/** The rules for newer Node versions that each linter's config turns on, when it is loaded in a project with `manifest`. */
function newerRulesFor(manifest: string): string[][] {
  const work = workDirectory({ "print-rules.mjs": PRINT_RULES, "project/package.json": manifest });
  try {
    return configuredIn(path.join(work.dir, "project")).map((names) => names.map((name) => name.split("/", 2)[1]).filter((name) => NODE_26_RULES.some((newer) => newer === name)));
  } finally {
    work.dispose();
  }
}

/** The names `print-rules.mjs` prints when it runs in `directory`. The script is one level up, where this package can be imported by name. */
function configuredIn(directory: string): string[][] {
  const run = spawnSync(process.execPath, ["../print-rules.mjs"], { cwd: directory, encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  return JSON.parse(run.stdout);
}

describe("the rules for newer Node versions", () => {
  it("are on from the first version that has the feature", () => {
    assert.deepEqual(newerRulesIn(unicornSettings(null)), []);
    assert.deepEqual(newerRulesIn(unicornSettings("22.18.0")), []);
    assert.deepEqual(newerRulesIn(unicornSettings("24.0.0")), NODE_24_RULES);
    assert.deepEqual(newerRulesIn(unicornSettings("26.1.0")), NODE_26_RULES);
  });

  it("follow engines.node of the project the linter runs in, in both linters", () => {
    assert.deepEqual(newerRulesFor('{ "engines": { "node": ">=24" } }'), [NODE_24_RULES, NODE_24_RULES]);
    assert.deepEqual(newerRulesFor('{ "engines": { "node": "^22.18 || >=24" } }'), [[], []]);
    assert.deepEqual(newerRulesFor("{}"), [[], []]);
  });

  it("the catalog lists each one with its version", () => {
    const rows = catalogPart("## For newer Node versions", "## Left out").split("\n").filter((line) => line.startsWith("| `unicorn/")).map(tableCells);
    const expected = Object.entries(NEWER_NODE_RULES).flatMap(([since, names]) => names.map((name) => [name, since]));
    assert.deepEqual(rows.map(([rule, , since]) => [unicornNames(rule)[0], since]), expected);
  });
});

describe("the catalog of eslint-plugin-unicorn's rules", () => {
  const entries = catalogPart("## Entries", "## Settings");
  const typeChecked = firstCells(catalogPart("## With type information", "## For newer Node versions"));
  const newer = firstCells(catalogPart("## For newer Node versions", "## Left out"));
  const leftOut = firstCells(catalogPart("## Left out", "## For other configs"));
  const elsewhere = unicornNames(unicornCatalog.slice(unicornCatalog.indexOf("\n## For other configs")));

  it("lists under each entry exactly the rules the config turns on for it", () => {
    for (const [entry, names] of Object.entries(UNICORN_RULES)) {
      const section = entries.split("\n### ").find((part) => part.startsWith(`${entry} · `));
      assert.deepEqual(firstCells(section ?? ""), [...names], entry);
    }
    assert.deepEqual(firstCells(entries).toSorted(compareCodeUnits), Object.keys(UNICORN_SETTINGS).toSorted(compareCodeUnits));
  });

  it("lists under type information exactly the rules recommended-type-checked adds", () => {
    assert.deepEqual(typeChecked, [...UNICORN_TYPE_CHECKED_RULES]);
    const untyped = rulesOf(plugin.configs.recommended);
    const added = Object.keys(rulesOf(plugin.configs["recommended-type-checked"])).filter((name) => name.startsWith("unicorn/") && !Object.hasOwn(untyped, name));
    assert.deepEqual(added, UNICORN_TYPE_CHECKED_RULES.map((name) => `unicorn/${name}`));
  });

  it("places every rule of the installed plugin exactly once", () => {
    const current = Object.entries(unicorn.rules ?? {}).filter(([, rule]) => !rule.meta?.deprecated).map(([name]) => name);
    assert.deepEqual([...firstCells(entries), ...typeChecked, ...newer, ...leftOut, ...elsewhere].toSorted(compareCodeUnits), current.toSorted(compareCodeUnits));
  });

  it("puts under Node and the browser exactly the rules node-extended and browser turn on", () => {
    assert.deepEqual(row("Node"), [...NODE_UNICORN_RULES]);
    assert.deepEqual(row("Browser"), Object.values(BROWSER_RULES).flat().toSorted(compareCodeUnits));
  });

  it("counts the rules of each entry as they are, as the README does", () => {
    for (const [entry, names] of Object.entries(UNICORN_RULES)) {
      const rows = [unicornCatalog, readme].map((text) => tableCells(text.split("\n").find((line) => line.startsWith(`| ${entry} |`)) ?? ""));
      assert.deepEqual([rows[0][3], rows[1][2]], [String(names.length), String(names.length)], entry);
    }
    assert.match(readme, new RegExp(`${Object.keys(UNICORN_SETTINGS).length} rules of \`eslint-plugin-unicorn\``));
  });
});
