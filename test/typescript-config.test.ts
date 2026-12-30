/**
 * The ticket's acceptance for the opt-in `typescript`, `typescript-extended` and `typescript-extended-type-checked` configs, end
 * to end: the README's setup blocks, as written, under ESLint and under Oxlint, on the files in `test/fixtures/typescript/`, which
 * hold one case for each scenario. Each linter loads the BUILT package by its name, the way an installed project does.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { describe, it } from "node:test";

import { ESLint } from "eslint";

import { compareCodeUnits } from "../src/lib/code-unit-order.ts";
import { assertErrorsWithoutFixOrSuggestion, assertNoParseErrors, onFixtures, readmeBlock, relatedReports, ROOT, runEslintWithConfigFile, runOxlint } from "./support.ts";
import type { Report } from "./support.types.ts";
import type { WithoutOptionalPlugins } from "./typescript-config.types.ts";

const FIXTURES = path.join(ROOT, "test", "fixtures", "typescript");

/**
 * The rules this ticket is about: the `ts-` rules, `eqeqeq`, the `-extended` configs' rules (under the same names in either
 * linter's report).
 */
const TYPESCRIPT_RELATED = /^(clean-code\/ts-|eqeqeq$|@typescript-eslint\/|promise\/|no-unused-vars$)/;

/** `typescript-extended` adds the type assertion, the `lib` directive, and the `.then()` with a rejection callback in a `.js` file. */
function extendedExpected(): Record<string, string[]> {
  return {
    ...recommendedExpected(),
    "src/assertion.ts": ["@typescript-eslint/consistent-type-assertions"],
    "src/fetch.js": ["promise/prefer-catch"],
  };
}

/** What `recommended` reports in each fixture file, under either linter. */
function recommendedExpected(): Record<string, string[]> {
  return { ...typescriptExpected(), "src/dom.ts": ["@typescript-eslint/triple-slash-reference"] };
}

/** What `typescript` reports in each fixture file, under either linter. */
function typescriptExpected(): Record<string, string[]> {
  return {
    "src/account.ts": ["clean-code/ts-no-definite-assignment-assertion"],
    "src/compare.js": ["eqeqeq"],
    "src/express.ts": ["clean-code/ts-no-module-augmentation"],
    "src/invoice.ts": ["clean-code/ts-types-in-types-file"],
    "src/legacy.ts": ["clean-code/ts-no-amd-dependency"],
    "src/roster.types.ts": ["clean-code/ts-no-nullable-type-alias"],
    "src/ticket.ts": ["clean-code/ts-no-null-and-undefined"],
  };
}

function typescriptReports(reports: Report[]): Record<string, string[]> {
  return relatedReports(reports, TYPESCRIPT_RELATED);
}

const ALL_CONFIGS = [
  "recommended",
  "recommended-type-checked",
  "ai",
  "typescript",
  "typescript-extended",
  "typescript-extended-type-checked",
  "node",
  "node-extended",
  "browser",
  "react",
  "react-extended", "tanstack-query",
  "jsdoc",
  "package-json", "css", "json", "html", "markdown",
];

const OXLINT_EXTENDED_ALONE = 'import { typescriptExtended } from "@hey-proxie/clean-code-lint/oxlint";\n\nexport default { extends: [typescriptExtended] };\n';

/**
 * Imports the built package with every optional peer plugin made unresolvable, as in a project that installed only the plugin,
 * ESLint and typescript-eslint. Lists every config, and lints a file with `typescript`, and with
 * `typescript-extended`.
 */
function withoutOptionalPlugins(): WithoutOptionalPlugins {
  const script = `
import { registerHooks } from "node:module";
const OPTIONAL = new Set(["eslint-plugin-promise", "eslint-plugin-n", "eslint-plugin-react", "eslint-plugin-react-hooks", "eslint-plugin-jsdoc", "eslint-plugin-package-json"]);
registerHooks({
  resolve(specifier, context, next) {
    if (OPTIONAL.has(specifier)) throw Object.assign(new Error("Cannot find module '" + specifier + "'"), { code: "MODULE_NOT_FOUND" });
    return next(specifier, context);
  },
});
const { default: cleanCode } = await import("@hey-proxie/clean-code-lint");
const { Linter } = await import("eslint");
const lengths = Object.fromEntries(Object.entries(cleanCode.configs).map(([name, config]) => [name, config.length]));
function lint(config) {
  try {
    const messages = new Linter().verify("export const same = (a: number, b: number) => a == b;", config, "same.ts");
    return messages.map((message) => message.ruleId).join(",");
  } catch (error) {
    return error.message;
  }
}
const typescriptLint = lint(cleanCode.configs.typescript);
const extendedLint = lint([...cleanCode.configs.typescript, ...cleanCode.configs["typescript-extended"]]);
console.log(JSON.stringify({ lengths, typescriptLint, extendedLint }));
`;
  const run = spawnSync(process.execPath, ["--input-type=module", "-e", script], { cwd: ROOT, encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  return JSON.parse(run.stdout);
}

describe("the typescript config", () => {
  it("ESLint: the README's typescript setup reports the definite assignment, the amd-dependency, the augmentation, the inline type, the type with null and undefined, the exported type that may be null, and == null", async () => {
    const reports = await onFixtures(FIXTURES, runEslintWithConfigFile, { eslintConfig: readmeBlock("eslint-typescript") });
    assertNoParseErrors(reports);
    assert.deepEqual(typescriptReports(reports), typescriptExpected());
    assert.ok(reports.some((report) => report.file === "src/clean.ts"), "ESLint did not lint clean.ts, so the files with no report could not fail");
  });

  it("Oxlint: the README's typescript setup reports the same rules as ESLint, in the same files", async () => {
    const reports = await onFixtures(FIXTURES, (directory) => runOxlint(directory, [], readmeBlock("oxlint-typescript")));
    assertNoParseErrors(reports);
    assert.deepEqual(typescriptReports(reports), typescriptExpected());
  });

  it("ESLint: each ts- report is an error, with no fix and no suggestion, on the line of its case", async () => {
    await onFixtures(FIXTURES, async (directory) => {
      const results = await new ESLint({ cwd: directory }).lintFiles(["src/*.{js,ts}"]);
      const messages = results.flatMap((result) => result.messages).filter((message) => message.ruleId?.startsWith("clean-code/ts-"));
      assert.deepEqual(messages.map((message) => [message.ruleId, message.line]).toSorted((first, second) => compareCodeUnits(String(first), String(second))), [
        ["clean-code/ts-no-amd-dependency", 1],
        ["clean-code/ts-no-definite-assignment-assertion", 2],
        ["clean-code/ts-no-module-augmentation", 3],
        ["clean-code/ts-no-null-and-undefined", 1],
        ["clean-code/ts-no-nullable-type-alias", 2],
        ["clean-code/ts-types-in-types-file", 1],
      ]);
      assertErrorsWithoutFixOrSuggestion(messages);
    }, { eslintConfig: readmeBlock("eslint-typescript") });
  });

  it("ESLint and Oxlint: a project on recommended alone gets the same reports, and none for the _event parameter", async () => {
    const eslintReports = await onFixtures(FIXTURES, runEslintWithConfigFile, { eslintConfig: readmeBlock("eslint") });
    const oxlintReports = await onFixtures(FIXTURES, (directory) => runOxlint(directory, [], readmeBlock("oxlint")));
    assert.deepEqual(typescriptReports(eslintReports), recommendedExpected());
    assert.deepEqual(typescriptReports(oxlintReports), recommendedExpected());
  });

  it("ESLint: with only this plugin and typescript-eslint installed, every config can be listed and typescript lints", () => {
    const result = withoutOptionalPlugins();
    assert.deepEqual(Object.keys(result.lengths), ALL_CONFIGS);
    assert.ok(Object.values(result.lengths).every((length) => length > 0), JSON.stringify(result.lengths));
    assert.equal(result.typescriptLint, "eqeqeq");
    assert.match(result.extendedLint, /typescript-extended config needs eslint-plugin-promise: npm install --save-dev eslint-plugin-promise/);
  });
});

describe("the typescript-extended config", () => {
  it("ESLint: typescript-eslint's rules and promise/prefer-catch report each scenario, as errors", async () => {
    const reports = await onFixtures(FIXTURES, runEslintWithConfigFile, { eslintConfig: readmeBlock("eslint-typescript-extended") });
    assertNoParseErrors(reports);
    assert.deepEqual(typescriptReports(reports), extendedExpected());
    assert.deepEqual(reports.flatMap((report) => report.warnings), []);
  });

  it("Oxlint: the native typescript and promise plugins report the same rules, in the same files, as errors", async () => {
    const reports = await onFixtures(FIXTURES, (directory) => runOxlint(directory, [], readmeBlock("oxlint-typescript-extended")));
    assertNoParseErrors(reports);
    assert.deepEqual(typescriptReports(reports), extendedExpected());
    assert.deepEqual(reports.flatMap((report) => report.warnings.filter((rule) => TYPESCRIPT_RELATED.test(rule))), []);
  });

  it("Oxlint: typescriptExtended alone loads no JS plugin, and reports the type assertion and the .then() with a rejection callback", async () => {
    const reports = await onFixtures(FIXTURES, (directory) => runOxlint(directory, [], OXLINT_EXTENDED_ALONE));
    assert.deepEqual(typescriptReports(reports), {
      "src/assertion.ts": ["@typescript-eslint/consistent-type-assertions"],
      "src/fetch.js": ["promise/prefer-catch"],
    });
    assert.deepEqual(reports.flatMap((report) => report.rules).filter((rule) => rule.startsWith("clean-code/")), []);
  });
});

describe("the typescript-extended-type-checked config", () => {
  it("ESLint: also reports the floating saveOrder(order) and the switch that misses a member of the union", async () => {
    const reports = await onFixtures(FIXTURES, runEslintWithConfigFile, { eslintConfig: readmeBlock("eslint-typescript-extended-type-checked") });
    assertNoParseErrors(reports);
    assert.deepEqual(typescriptReports(reports), {
      ...extendedExpected(),
      "src/orders.ts": ["@typescript-eslint/no-floating-promises", "@typescript-eslint/switch-exhaustiveness-check"],
    });
  });

  it("ESLint: typescript-extended alone, without type information, does not report orders.ts", async () => {
    const reports = await onFixtures(FIXTURES, runEslintWithConfigFile, { eslintConfig: readmeBlock("eslint-typescript-extended") });
    assert.ok(reports.some((report) => report.file === "src/orders.ts"), "ESLint did not lint orders.ts, so this check could not fail");
    assert.deepEqual(typescriptReports(reports)["src/orders.ts"], undefined);
  });
});
