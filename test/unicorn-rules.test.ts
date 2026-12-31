/** The rules of `eslint-plugin-unicorn` in `recommended`: the README's setup blocks, as written, under ESLint and under Oxlint, report one case for each catalog entry in `test/fixtures/unicorn/`, and nothing in `clean.ts`, which has what the catalog leaves out on purpose. */
import assert from "node:assert/strict";
import path from "node:path";
import { describe, it } from "node:test";

import { Linter } from "eslint";

import { TEST_FILES } from "../src/configs.ts";
import plugin from "../src/index.ts";
import { compareCodeUnits } from "../src/lib/code-unit-order.ts";
import { recommended as oxlintRecommended } from "../src/oxlint.ts";
import { OXLINT_NATIVE_DEFAULTS, UNICORN_SETTINGS } from "../src/unicorn-rules.ts";
import { nativeUnicornDefaults, rulesOf } from "./plugin-support.ts";
import { assertNoParseErrors, onFixtures, readmeBlock, relatedReports, ROOT, runEslintWithConfigFile, runOxlint, workDirectory } from "./support.ts";
import type { Report } from "./support.types.ts";

const FIXTURES = path.join(ROOT, "test", "fixtures", "unicorn");

/** The rule each fixture file breaks, by its name without a prefix. `clean.ts` breaks none, and nor does `paths.ts`, which imports a function of `node:path` by its name. */
const EXPECTED: Record<string, string[]> = {
  "src/builtins.ts": ["prefer-structured-clone"],
  "src/conditions.ts": ["no-negated-condition"],
  "src/effects.ts": ["no-array-sort"],
  "src/errors.ts": ["custom-error-definition", "error-message"],
  "src/exits.ts": ["no-process-exit"],
  "src/functions.ts": ["no-object-as-default-parameter"],
  "src/guard.ts": ["prefer-early-return"],
  "src/kinds.ts": ["prefer-switch"],
  "src/loops.ts": ["no-for-loop"],
  "src/mistakes.ts": ["no-unsafe-string-replacement"],
  "src/names.ts": ["name-replacements"],
  "src/needless.ts": ["no-unused-builtin-method-return", "no-useless-coercion"],
  "src/promises.ts": ["no-await-in-promise-methods"],
  "src/resources.ts": ["no-missing-local-resource"],
  "src/rewritten.ts": ["no-caught-error-message-rewrite"],
  "src/style.ts": ["no-zero-fractions", "switch-case-braces"],
  "src/thrown.ts": ["no-useless-else"],
  "src/unused.ts": ["no-unused-properties"],
  "src/wrapped.ts": ["no-repeated-call-wrappers"],
};

function expectedAs(prefix: string): Record<string, string[]> {
  return Object.fromEntries(Object.entries(EXPECTED).map(([file, names]) => [file, names.map((name) => `${prefix}/${name}`)]));
}

function unicornReports(reports: Report[]): Record<string, string[]> {
  return relatedReports(reports, /^unicorn(-js)?\//);
}

function lintNames(code: string): string[] {
  return new Linter().verify(code, plugin.configs.recommended, "sample.ts").map((message) => String(message.ruleId)).filter((name) => name.startsWith("unicorn/"));
}

const DEFAULT_PARAMETERS_CASES = {
  "tsconfig.json": '{ "compilerOptions": { "strict": true, "target": "es2022", "module": "esnext", "noEmit": true }, "include": ["src"] }',
  "src/may-be-null.ts": 'export function label(text: string | null): string {\n  const shown = text ?? "none";\n  return shown;\n}\n',
  "src/may-be-left-out.ts": 'export function label(text?: string): string {\n  const shown = text ?? "none";\n  return shown;\n}\n',
};

/** The files in `directory` in which the README's setup for the typed config reports `prefer-default-parameters`. */
async function askedForDefaults(directory: string): Promise<string[]> {
  const reports = await runEslintWithConfigFile(directory);
  assertNoParseErrors(reports);
  return reports.filter(({ rules }) => rules.includes("unicorn/prefer-default-parameters")).map(({ file }) => file);
}

describe("the rules of eslint-plugin-unicorn in recommended", () => {
  it("ESLint: the README's setup reports the case of each entry, as errors, and nothing in clean.ts", async () => {
    const reports = await onFixtures(FIXTURES, runEslintWithConfigFile, { eslintConfig: readmeBlock("eslint") });
    assertNoParseErrors(reports);
    assert.deepEqual(unicornReports(reports), expectedAs("unicorn"));
    assert.deepEqual(reports.flatMap((report) => report.warnings), []);
    assert.ok(reports.some((report) => report.file === "src/clean.ts"), "ESLint did not lint clean.ts, so it could not fail");
  });

  it("Oxlint: the README's setup reports the same rules as ESLint, in the same files", async () => {
    const reports = await onFixtures(FIXTURES, (directory) => runOxlint(directory, [], readmeBlock("oxlint")));
    assertNoParseErrors(reports);
    assert.deepEqual(unicornReports(reports), expectedAs("unicorn-js"));
  });

  it("asks for full names, but not to shorten application or configuration, nor to rename i, props or ref", () => {
    assert.deepEqual(lintNames("export function run(ctx: string, err: string) { return [ctx, err]; }"), ["unicorn/name-replacements", "unicorn/name-replacements"]);
    assert.deepEqual(lintNames("export function run(application: string, configuration: string, props: string, ref: string) { return [application, configuration, props, ref]; }"), []);
    assert.deepEqual(lintNames("export const doubled = (rows: number[]) => rows.map((row, i) => row * i);"), []);
  });

  it("lets a function of node:path be imported by its name, and still asks for the named import of node:util", () => {
    assert.deepEqual(lintNames('import { join } from "node:path";\nexport const file = join("a", "b");\n'), []);
    assert.deepEqual(lintNames('import util from "node:util";\nexport const text = util.inspect(1);\n'), ["unicorn/import-style"]);
  });

  it("asks a question word of a variable that holds a boolean, but not of a function that does something and answers whether it did", () => {
    assert.deepEqual(lintNames("export function closeRow(id: number): boolean { return id > 0; }"), []);
    assert.deepEqual(lintNames("export function hasRow(id: number): number { return id; }"), ["unicorn/consistent-boolean-name"]);
  });

  it("Oxlint: turns off exactly the native copies that are on by default, so nothing is reported twice", () => {
    const expected = nativeUnicornDefaults().filter((name) => Object.hasOwn(UNICORN_SETTINGS, name)).toSorted(compareCodeUnits);
    assert.ok(expected.length > 0, "Oxlint listed no native default");
    assert.deepEqual([...OXLINT_NATIVE_DEFAULTS].toSorted(compareCodeUnits), expected);
    const off = Object.entries(oxlintRecommended.rules).filter(([name, setting]) => setting === "off" && name.startsWith("unicorn/")).map(([name]) => name);
    assert.deepEqual(off.toSorted(compareCodeUnits), expected.map((name) => `unicorn/${name}`));
  });

  it("both linters turn on the same rules with the same settings, and none is a rule the package has under another name", () => {
    const outsideTests = plugin.configs.recommended.filter(({ files }) => files !== TEST_FILES);
    const eslint = Object.entries(rulesOf(outsideTests)).filter(([name]) => name.startsWith("unicorn/"));
    assert.deepEqual(eslint, Object.entries(UNICORN_SETTINGS).map(([name, setting]) => [`unicorn/${name}`, setting]));
    const oxlint = Object.entries(oxlintRecommended.rules).filter(([name]) => name.startsWith("unicorn-js/"));
    assert.deepEqual(oxlint, Object.entries(UNICORN_SETTINGS).map(([name, setting]) => [`unicorn-js/${name}`, setting]));
  });
});

describe("the rule of eslint-plugin-unicorn in recommended-type-checked", () => {
  it("the README's setup asks for a default parameter where the value may be left out, and not where it may be null", async () => {
    const work = workDirectory({ ...DEFAULT_PARAMETERS_CASES, "eslint.config.js": readmeBlock("eslint-type-checked") });
    try {
      assert.deepEqual(await askedForDefaults(work.dir), ["src/may-be-left-out.ts"]);
    } finally {
      work.dispose();
    }
  });
});

describe("a global swapped in a test", () => {
  const SWAPS_FETCH = "globalThis.fetch = () => { throw new Error(\"no network\"); };\nexport {};\n";
  const RULE = "no-global-object-property-assignment";
  const files = { "src/swap.ts": SWAPS_FETCH, "src/swap.test.ts": SWAPS_FETCH };

  function swapsReported(reports: Report[]): string[] {
    const reported = Object.entries(unicornReports(reports));
    return reported.filter(([, rules]) => rules.some((rule) => rule.endsWith(`/${RULE}`))).map(([file]) => file);
  }

  it("ESLint: is reported in the code and not in the test file", async () => {
    const work = workDirectory({ ...files, "eslint.config.js": readmeBlock("eslint") });
    try {
      const reports = await runEslintWithConfigFile(work.dir);
      assert.deepEqual(swapsReported(reports), ["src/swap.ts"]);
    } finally {
      work.dispose();
    }
  });

  it("Oxlint: is reported in the code and not in the test file", () => {
    const work = workDirectory(files);
    try {
      const reports = runOxlint(work.dir, [], readmeBlock("oxlint"));
      assert.deepEqual(swapsReported(reports), ["src/swap.ts"]);
    } finally {
      work.dispose();
    }
  });
});
