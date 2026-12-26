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
import { BROWSER_RULES, NEWER_NODE_RULES, NODE_UNICORN_RULES, OXLINT_NATIVE_DEFAULTS, UNICORN_RULES, UNICORN_SETTINGS, UNICORN_TYPE_CHECKED_RULES, unicornSettings } from "../src/unicorn-rules.ts";
import { nativeUnicornDefaults, readme, recommendedExtendedCatalog, rulesOf, tableCells } from "./plugin-support.ts";
import { ROOT, assertNoParseErrors, onFixtures, readmeBlock, relatedReports, runEslintWithConfigFile, runOxlint, workDirectory } from "./support.ts";
import type { Report } from "./support.types.ts";

const FIXTURES = join(ROOT, "test", "fixtures", "recommended-extended");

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
    const expected = nativeUnicornDefaults().filter((name) => name in UNICORN_SETTINGS).sort();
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

const DEFAULT_PARAMETERS_CASES = {
  "tsconfig.json": '{ "compilerOptions": { "strict": true, "target": "es2022", "module": "esnext", "noEmit": true }, "include": ["src"] }',
  "src/may-be-null.ts": 'export function label(text: string | null): string {\n  const shown = text ?? "none";\n  return shown;\n}\n',
  "src/may-be-left-out.ts": 'export function label(text?: string): string {\n  const shown = text ?? "none";\n  return shown;\n}\n',
};

/** The files in `dir` in which the README's setup for the typed config reports `prefer-default-parameters`. */
async function askedForDefaults(dir: string): Promise<string[]> {
  const reports = await runEslintWithConfigFile(dir);
  assertNoParseErrors(reports);
  return reports.filter(({ rules }) => rules.includes("unicorn/prefer-default-parameters")).map(({ file }) => file);
}

describe("the recommended-extended-type-checked config", () => {
  it("the README's setup asks for a default parameter where the value may be left out, and not where it may be null", async () => {
    const work = workDirectory({ ...DEFAULT_PARAMETERS_CASES, "eslint.config.js": readmeBlock("eslint-recommended-extended-type-checked") });
    try {
      assert.deepEqual(await askedForDefaults(work.dir), ["src/may-be-left-out.ts"]);
    } finally {
      work.dispose();
    }
  });
});

const NODE_24_RULES = [...NEWER_NODE_RULES["24.0.0"]];
const NODE_26_RULES = [...NODE_24_RULES, ...NEWER_NODE_RULES["26.0.0"]];

/** The rules for newer Node versions that `settings` turns on. */
function newerRulesIn(settings: Record<string, unknown>): string[] {
  return Object.keys(settings).filter((name) => !(name in UNICORN_SETTINGS));
}

/** Prints the names of the rules in the `recommended-extended` config of each linter. */
const PRINT_RULES = `
import cleanCode from "@hey-proxie/clean-code-lint";
import { recommendedExtended } from "@hey-proxie/clean-code-lint/oxlint";
const eslint = Object.assign({}, ...cleanCode.configs["recommended-extended"].map((entry) => entry.rules));
console.log(JSON.stringify([eslint, recommendedExtended.rules].map((rules) => Object.keys(rules))));
`;

/** The rules for newer Node versions that each linter's config turns on, when it is loaded in a project with `manifest`. */
function newerRulesFor(manifest: string): string[][] {
  const work = workDirectory({ "print-rules.mjs": PRINT_RULES, "project/package.json": manifest });
  try {
    return configuredIn(join(work.dir, "project")).map((names) => names.map((name) => name.split("/")[1]).filter((name) => NODE_26_RULES.some((newer) => newer === name)));
  } finally {
    work.dispose();
  }
}

/** The names `print-rules.mjs` prints when it runs in `dir`. The script is one level up, where this package can be imported by name. */
function configuredIn(dir: string): string[][] {
  const run = spawnSync(process.execPath, ["../print-rules.mjs"], { cwd: dir, encoding: "utf8" });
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

describe("the recommended-extended catalog", () => {
  const entries = catalogPart("## Entries", "## Settings");
  const typeChecked = firstCells(catalogPart("## With type information", "## For newer Node versions"));
  const newer = firstCells(catalogPart("## For newer Node versions", "## Left out"));
  const leftOut = firstCells(catalogPart("## Left out", "## For other configs"));
  const elsewhere = unicornNames(recommendedExtendedCatalog.slice(recommendedExtendedCatalog.indexOf("\n## For other configs")));

  it("lists under each entry exactly the rules the config turns on for it", () => {
    for (const [entry, names] of Object.entries(UNICORN_RULES)) {
      const section = entries.split("\n### ").find((part) => part.startsWith(`${entry} · `));
      assert.deepEqual(firstCells(section ?? ""), [...names], entry);
    }
    assert.deepEqual(firstCells(entries).sort(), Object.keys(UNICORN_SETTINGS).sort());
  });

  it("lists under type information exactly the rules recommended-extended-type-checked adds", () => {
    assert.deepEqual(typeChecked, [...UNICORN_TYPE_CHECKED_RULES]);
    const untyped = rulesOf(plugin.configs["recommended-extended"]);
    const added = Object.keys(rulesOf(plugin.configs["recommended-extended-type-checked"])).filter((name) => !(name in untyped));
    assert.deepEqual(added, UNICORN_TYPE_CHECKED_RULES.map((name) => `unicorn/${name}`));
  });

  it("places every rule of the installed plugin exactly once", () => {
    const current = Object.entries(unicorn.rules ?? {}).filter(([, rule]) => !rule.meta?.deprecated).map(([name]) => name);
    assert.deepEqual([...firstCells(entries), ...typeChecked, ...newer, ...leftOut, ...elsewhere].sort(), current.sort());
  });

  it("puts under Node and the browser exactly the rules node-extended and browser turn on", () => {
    const row = (where: string) => unicornNames(recommendedExtendedCatalog.split("\n").find((line) => line.startsWith(`| ${where} |`)) ?? "");
    assert.deepEqual(row("Node"), [...NODE_UNICORN_RULES]);
    assert.deepEqual(row("Browser"), Object.values(BROWSER_RULES).flat().sort());
  });

  it("counts the rules of each entry as they are, as the README does", () => {
    for (const [entry, names] of Object.entries(UNICORN_RULES)) {
      const rows = [recommendedExtendedCatalog, readme].map((text) => tableCells(text.split("\n").find((line) => line.startsWith(`| ${entry} |`)) ?? ""));
      assert.deepEqual([rows[0][3], rows[1][2]], [String(names.length), String(names.length)], entry);
    }
    assert.match(readme, new RegExp(`opt-in config of ${Object.keys(UNICORN_SETTINGS).length} rules`));
  });
});
