/**
 * The opt-in `recommended-extended` config:
 * - the README's setup blocks, as written, under ESLint and under Oxlint, report one case for each catalog entry in
 *   `test/fixtures/recommended-extended/`, and nothing in `clean.ts`, which has what the catalog leaves out on purpose;
 * - `docs/catalog-recommended-extended.md` places every rule of the installed `eslint-plugin-unicorn` once, and the rules it puts
 *   under an entry are exactly the ones both linters turn on.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { Linter } from "eslint";
import unicorn from "eslint-plugin-unicorn";
import plugin from "../src/index.ts";
import { recommendedExtended } from "../src/oxlint.ts";
import { OXLINT_NATIVE_DEFAULTS, UNICORN_RULES, UNICORN_SETTINGS } from "../src/unicorn-rules.ts";
import { readme, recommendedExtendedCatalog, rulesOf, tableCells } from "./plugin-support.ts";
import { ROOT, assertNoParseErrors, onFixtures, readmeBlock, relatedReports, runEslintWithConfigFile, runOxlint } from "./support.ts";
import type { OxlintRule } from "./recommended-extended.types.ts";
import type { Report } from "./support.types.ts";

const FIXTURES = join(ROOT, "test", "fixtures", "recommended-extended");
const OXLINT = join(ROOT, "node_modules", "oxlint", "bin", "oxlint");

/** The rule each fixture file breaks, by its name without a prefix. `clean.ts` breaks none. */
const EXPECTED: Record<string, string[]> = {
  "src/builtins.ts": ["prefer-structured-clone"],
  "src/conditions.ts": ["no-negated-condition"],
  "src/effects.ts": ["no-array-sort"],
  "src/errors.ts": ["error-message"],
  "src/functions.ts": ["no-object-as-default-parameter"],
  "src/guard.ts": ["prefer-early-return"],
  "src/loops.ts": ["no-for-loop"],
  "src/mistakes.ts": ["no-unsafe-string-replacement"],
  "src/names.ts": ["name-replacements"],
  "src/needless.ts": ["no-unused-builtin-method-return", "no-useless-coercion"],
  "src/promises.ts": ["no-await-in-promise-methods"],
};

function expectedAs(prefix: string): Record<string, string[]> {
  return Object.fromEntries(Object.entries(EXPECTED).map(([file, names]) => [file, names.map((name) => `${prefix}/${name}`)]));
}

function unicornReports(reports: Report[]): Record<string, string[]> {
  return relatedReports(reports, /^unicorn(-js)?\//);
}

/** The part of the catalog from the heading `start` to the heading `end`. */
function catalogPart(start: string, end: string): string {
  return recommendedExtendedCatalog.slice(recommendedExtendedCatalog.indexOf(`\n${start}`), recommendedExtendedCatalog.indexOf(`\n${end}`));
}

/** The rule in the first cell of each table row of `text`. */
function firstCells(text: string): string[] {
  return text.split("\n").filter((line) => line.startsWith("| `unicorn/")).flatMap((line) => unicornNames(tableCells(line)[0]));
}

/** The names of the plugin's rules in `text`, in order. */
function unicornNames(text: string): string[] {
  return [...text.matchAll(/`unicorn\/([a-z\d-]+)`/g)].map(([, name]) => name);
}

function lintNames(code: string): string[] {
  const settings = [...plugin.configs.recommended, ...plugin.configs["recommended-extended"]];
  return new Linter().verify(code, settings, "sample.ts").map((message) => String(message.ruleId)).filter((name) => name.startsWith("unicorn/"));
}

describe("the recommended-extended config", () => {
  it("ESLint: the README's setup reports the case of each entry, as errors, and nothing in clean.ts", async () => {
    const reports = await onFixtures(FIXTURES, runEslintWithConfigFile, { eslintConfig: readmeBlock("eslint-recommended-extended") });
    assertNoParseErrors(reports);
    assert.deepEqual(unicornReports(reports), expectedAs("unicorn"));
    assert.deepEqual(reports.flatMap((report) => report.warnings), []);
    assert.ok(reports.some((report) => report.file === "src/clean.ts"), "ESLint did not lint clean.ts, so it could not fail");
  });

  it("Oxlint: the README's setup reports the same rules as ESLint, in the same files", async () => {
    const reports = await onFixtures(FIXTURES, (dir) => runOxlint(dir, [], readmeBlock("oxlint-recommended-extended")));
    assertNoParseErrors(reports);
    assert.deepEqual(unicornReports(reports), expectedAs("unicorn-js"));
  });

  it("ESLint and Oxlint: a project on recommended alone gets none of its rules", async () => {
    const eslintReports = await onFixtures(FIXTURES, runEslintWithConfigFile, { eslintConfig: readmeBlock("eslint") });
    const oxlintReports = await onFixtures(FIXTURES, (dir) => runOxlint(dir, [], readmeBlock("oxlint")));
    assert.deepEqual(unicornReports(eslintReports), {});
    assert.deepEqual(relatedReports(oxlintReports, /^unicorn-js\//), {});
  });

  it("asks for full names, but not to shorten application or configuration, nor to rename i, props or ref", () => {
    assert.deepEqual(lintNames("export function run(ctx: string, err: string) { return [ctx, err]; }"), ["unicorn/name-replacements", "unicorn/name-replacements"]);
    assert.deepEqual(lintNames("export function run(application: string, configuration: string, props: string, ref: string) { return [application, configuration, props, ref]; }"), []);
    assert.deepEqual(lintNames("export const doubled = (rows: number[]) => rows.map((row, i) => row * i);"), []);
  });

  it("Oxlint: turns off exactly the native copies that are on by default, so nothing is reported twice", () => {
    const expected = nativeDefaults().filter((name) => name in UNICORN_SETTINGS).sort();
    assert.ok(expected.length > 0, "Oxlint listed no native default");
    assert.deepEqual([...OXLINT_NATIVE_DEFAULTS].sort(), expected);
    const off = Object.entries(recommendedExtended.rules).filter(([, setting]) => setting === "off").map(([name]) => name);
    assert.deepEqual(off.sort(), expected.map((name) => `unicorn/${name}`));
  });

  it("both linters turn on the same rules with the same settings, and override no rule of recommended", () => {
    const eslint = rulesOf(plugin.configs["recommended-extended"]);
    assert.deepEqual(eslint, Object.fromEntries(Object.entries(UNICORN_SETTINGS).map(([name, setting]) => [`unicorn/${name}`, setting])));
    const oxlint = Object.entries(recommendedExtended.rules).filter(([name]) => name.startsWith("unicorn-js/"));
    assert.deepEqual(oxlint, Object.entries(UNICORN_SETTINGS).map(([name, setting]) => [`unicorn-js/${name}`, setting]));
    assert.deepEqual(Object.keys(rulesOf(plugin.configs["recommended-type-checked"])).filter((name) => name in eslint), []);
  });
});

/** The rules Oxlint turns on when nothing configures it, from its native `unicorn` plugin. */
function nativeDefaults(): string[] {
  const listed = spawnSync(process.execPath, [OXLINT, "--rules", "--format", "json"], { encoding: "utf8", maxBuffer: 10 ** 8 });
  assert.equal(listed.status, 0, listed.stderr);
  const all: OxlintRule[] = JSON.parse(listed.stdout);
  return all.filter((rule) => rule.scope === "unicorn" && rule.default).map((rule) => rule.value);
}

describe("the recommended-extended catalog", () => {
  const entries = catalogPart("## Entries", "## Settings");
  const leftOut = firstCells(catalogPart("## Left out", "## For other configs"));
  const elsewhere = unicornNames(recommendedExtendedCatalog.slice(recommendedExtendedCatalog.indexOf("\n## For other configs")));

  it("lists under each entry exactly the rules the config turns on for it", () => {
    for (const [entry, names] of Object.entries(UNICORN_RULES)) {
      const section = entries.split("\n### ").find((part) => part.startsWith(`${entry} · `));
      assert.deepEqual(firstCells(section ?? ""), [...names], entry);
    }
    assert.deepEqual(firstCells(entries).sort(), Object.keys(UNICORN_SETTINGS).sort());
  });

  it("places every rule of the installed plugin exactly once", () => {
    const current = Object.entries(unicorn.rules ?? {}).filter(([, rule]) => !rule.meta?.deprecated).map(([name]) => name);
    assert.deepEqual([...firstCells(entries), ...leftOut, ...elsewhere].sort(), current.sort());
  });

  it("counts the rules of each entry as they are, as the README does", () => {
    for (const [entry, names] of Object.entries(UNICORN_RULES)) {
      const rows = [recommendedExtendedCatalog, readme].map((text) => tableCells(text.split("\n").find((line) => line.startsWith(`| ${entry} |`)) ?? ""));
      assert.deepEqual([rows[0][3], rows[1][2]], [String(names.length), String(names.length)], entry);
    }
    assert.match(readme, new RegExp(`opt-in config of ${Object.keys(UNICORN_SETTINGS).length} rules`));
  });
});
