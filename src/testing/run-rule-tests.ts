/**
 * Runs one rule's test cases under ESLint's RuleTester AND Oxlint's (ADR 0002: CI runs every rule's tests under both),
 * and adds the catalog's three checks for every fix ("How fixes stay safe", rule 5):
 *
 * 1. the output text (RuleTester's own `output`),
 * 2. the fixed output no longer reports, which is also the check that a second `--fix` changes nothing
 *    (a case whose fix is partial names the reports that remain in `outputErrors`),
 * 3. the code before and after, run on the same inputs, gives the same results (`behaviour`).
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { stripTypeScriptTypes } from "node:module";
import vm from "node:vm";
import { RuleTester as EslintRuleTester, type Rule } from "eslint";
import { RuleTester as OxlintRuleTester } from "oxlint/plugins-dev";
import tsParser from "@typescript-eslint/parser";
import type { CaseBase, CaseLists, CaseMaker, InvalidCase, RuleCases, ValidCase, WithItOnly, WithOutput } from "./run-rule-tests.types.ts";

const DEFAULT_FILENAME = "file.ts";

EslintRuleTester.describe = describe;
EslintRuleTester.it = it;
(EslintRuleTester as unknown as WithItOnly).itOnly = it.only;
OxlintRuleTester.describe = describe;
OxlintRuleTester.it = it as never;

/** Runs `cases` for `rule`, titled `ruleName`, under both linters, with the fix checks above. */
export function runRuleTests(ruleName: string, rule: Rule.RuleModule, cases: RuleCases): void {
  const extra = fixedOutputCases(cases.invalid);
  const all = { valid: [...cases.valid.map(normalise), ...extra.valid], invalid: [...cases.invalid, ...extra.invalid] };
  const { eslint, oxlint } = both(all);
  describe(`${ruleName} under ESLint`, () => {
    new EslintRuleTester().run(ruleName, rule, eslint as never);
  });
  describe(`${ruleName} under Oxlint`, () => {
    new OxlintRuleTester({ eslintCompat: true }).run(ruleName, rule as never, oxlint as never);
  });
  behaviourTests(ruleName, cases.invalid);
}

function both(cases: CaseLists) {
  return {
    eslint: { valid: cases.valid.map(eslintCase), invalid: cases.invalid.map((c) => invalidFor(eslintCase, c)) },
    oxlint: { valid: cases.valid.filter(isRunByOxlint).map(oxlintCase), invalid: cases.invalid.filter(isRunByOxlint).map((c) => invalidFor(oxlintCase, c)) },
  };
}

/** Whether `testCase` is run under Oxlint too: a case marked `eslintOnlyBecause` is not. */
function isRunByOxlint(testCase: CaseBase): boolean {
  return !testCase.eslintOnlyBecause;
}

function eslintCase(testCase: CaseBase): Record<string, unknown> {
  const { code, name, options } = testCase;
  return {
    code,
    ...(name ? { name } : {}),
    ...(options ? { options } : {}),
    filename: testCase.filename ?? DEFAULT_FILENAME,
    languageOptions: languageOptions(testCase),
  };
}

function languageOptions(testCase: CaseBase) {
  return {
    parser: tsParser,
    sourceType: testCase.sourceType ?? "module",
    parserOptions: { ecmaFeatures: { jsx: /\.[jt]sx$/.test(testCase.filename ?? DEFAULT_FILENAME) } },
  };
}

function oxlintCase(testCase: CaseBase): Record<string, unknown> {
  const { code, name, options } = testCase;
  return {
    code,
    ...(name ? { name } : {}),
    ...(options ? { options } : {}),
    filename: testCase.filename ?? DEFAULT_FILENAME,
    languageOptions: { sourceType: testCase.sourceType ?? "module" },
  };
}

function invalidFor(make: CaseMaker, testCase: InvalidCase) {
  return { ...make(testCase), errors: testCase.errors, output: testCase.output };
}

function behaviourTests(ruleName: string, invalid: InvalidCase[]): void {
  const withBehaviour = invalid.filter((testCase) => testCase.behaviour && testCase.output !== null);
  if (withBehaviour.length === 0) return;
  describe(`${ruleName}: a fix keeps behaviour`, () => {
    for (const testCase of withBehaviour) {
      it(testCase.name ?? testCase.code, () => {
        for (const expression of [testCase.behaviour].flat() as string[]) assertSameValueAfterFix(testCase, expression);
      });
    }
  });
}

/** Asserts that `expression` runs on the code of `testCase`, and gives the same result on its fixed output. */
function assertSameValueAfterFix(testCase: InvalidCase, expression: string): void {
  const filename = testCase.filename ?? DEFAULT_FILENAME;
  const before = evaluate(runnable(testCase.code, filename), expression);
  const after = evaluate(runnable(testCase.output as string, filename), expression);
  assert.equal(after, before, `${expression} gave a different result after the fix`);
  assert.doesNotMatch(before, /is not defined/, `${expression} could not run on the code before the fix`);
}

function runnable(code: string, filename: string): string {
  const js = /\.tsx?$/.test(filename) ? stripTypeScriptTypes(code, { mode: "strip" }) : code;
  return js.replaceAll(/^(\s*)export\s+(default\s+)?/gm, "$1");
}

function evaluate(code: string, expression: string): string {
  try {
    const value = vm.runInNewContext(`${code}\n;(${expression})`, {}, { timeout: 1000 });
    return `value ${JSON.stringify(value)}`;
  } catch (error) {
    return `throws ${(error as Error).message}`;
  }
}

/** The cases each fix in `invalid` adds: its output reports nothing (or only `outputErrors`, with no further fix). */
function fixedOutputCases(invalid: InvalidCase[]): CaseLists {
  const valid: CaseBase[] = [];
  const stillInvalid: InvalidCase[] = [];
  const fixable = invalid.filter(hasFix);
  for (const testCase of fixable) {
    const fixed = { ...testCase, code: testCase.output, name: `fixed output of: ${testCase.name ?? testCase.code}` };
    if (testCase.outputErrors === undefined) valid.push(fixed);
    else stillInvalid.push({ ...fixed, errors: testCase.outputErrors, output: null, outputErrors: undefined });
  }
  return { valid, invalid: stillInvalid };
}

function hasFix(testCase: InvalidCase): testCase is InvalidCase & WithOutput {
  return testCase.output !== null;
}

function normalise(testCase: ValidCase): CaseBase {
  return typeof testCase === "string" ? { code: testCase } : testCase;
}
