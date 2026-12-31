/**
 * Helpers for the tests that run whole configs: ESLint through its `ESLint` class, and Oxlint through its own binary on
 * files copied into `test/work/`, inside this package, so `@hey-proxie/clean-code-lint/…` resolves to the built package
 * the way it does in a project that installed it.
 */
import assert from "node:assert/strict";
import { spawnSync, type SpawnSyncReturns } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { ESLint, type Linter } from "eslint";

import { compareCodeUnits } from "../src/lib/code-unit-order.ts";
import type { FixtureSetup, LintRun, OxlintDiagnostic, OxlintOutput, Report, WorkDirectory } from "./support.types.ts";

export const ROOT = fileURLToPath(new URL("../", import.meta.url));
const WORK = path.join(ROOT, "test", "work");
const OXLINT = path.join(ROOT, "node_modules", ".bin", "oxlint");

const SOURCE_PATTERNS = ["**/*.{js,jsx,ts,tsx}"];

export const OXLINT_CONFIG = `import { recommended } from "@hey-proxie/clean-code-lint/oxlint";\n\nexport default { extends: [recommended] };\n`;

/**
 * Runs Oxlint with `config` (by default this package's `recommended`) and any `extraArguments` on every source file in `directory`, and
 * returns what it reported per file.
 */
export function runOxlint(directory: string, extraArguments: string[] = [], config = OXLINT_CONFIG): Report[] {
  writeFileSync(path.join(directory, "oxlint.config.ts"), config);
  const commandArguments = ["-c", "oxlint.config.ts", "--no-ignore", "--format", "json", ...extraArguments, ...oxlintSourceFiles(directory)];
  const result = spawnSync(OXLINT, commandArguments, { cwd: directory, encoding: "utf8" });
  if (result.error) throw result.error;
  return reportsByFile(parseOxlintOutput(result).diagnostics);
}

/**
 * The source files in `directory`, named one by one: given a directory, Oxlint skips what the repository's `.gitignore` ignores,
 * `test/work/` included, even with `--no-ignore`.
 */
function oxlintSourceFiles(directory: string): string[] {
  return Object.keys(readTree(directory)).filter((name) => /\.[cm]?[jt]sx?$/.test(name) && name !== "oxlint.config.ts");
}

function parseOxlintOutput(result: SpawnSyncReturns<string>): OxlintOutput {
  try {
    return JSON.parse(result.stdout);
  } catch {
    throw new Error(`oxlint gave no JSON (exit ${result.status}):\n${result.stdout}\n${result.stderr}`);
  }
}

function reportsByFile(diagnostics: OxlintDiagnostic[]): Report[] {
  const byFile = new Map<string, Report>();
  for (const diagnostic of diagnostics) addToReport(byFile, diagnostic);
  return byFile.values().toArray();
}

function addToReport(byFile: Map<string, Report>, diagnostic: OxlintDiagnostic): void {
  if (!diagnostic.code) throw new Error(`Oxlint stopped: ${diagnostic.message}`);
  const report = byFile.get(diagnostic.filename) ?? { file: diagnostic.filename, rules: [], warnings: [] };
  const rule = oxlintRuleName(diagnostic.code);
  report.rules.push(rule);
  if (diagnostic.severity === "warning") report.warnings.push(rule);
  byFile.set(diagnostic.filename, report);
}

export function readTree(directory: string): Record<string, string> {
  const files: Record<string, string> = {};
  const entries = readdirSync(directory, { recursive: true, withFileTypes: true }).filter((found) => found.isFile());
  for (const entry of entries) {
    const file = path.join(entry.parentPath, entry.name);
    files[path.relative(directory, file)] = readFileSync(file, "utf8");
  }
  return files;
}

/** The prefix in ESLint of the plugins that have another in Oxlint. */
const ESLINT_PREFIXES: Record<string, string> = {
  "typescript-eslint": "@typescript-eslint",
  typescript: "@typescript-eslint",
  "import-x-js": "import-x",
  import: "import-x",
  "eslint-comments-js": "@eslint-community/eslint-comments",
  "tanstack-query": "@tanstack/query",
};

/**
 * The rule name in an Oxlint diagnostic's `code`: `eslint(max-params)` gives `max-params`, `clean-code(stepdown-order)`
 * gives `clean-code/stepdown-order`.
 */
function oxlintRuleName(code: string): string {
  const match = /^([\w-]+)\((.+)\)$/.exec(code);
  if (!match) return code;
  const [, plugin, rule] = match;
  if (plugin === "eslint") return rule;
  if (rule === "only-export-components") return `react-refresh/${rule}`;
  return `${ESLINT_PREFIXES[plugin] ?? plugin}/${rule}`;
}

/** Runs ESLint with `config` on every source file in `directory`, or on the files matching `patterns`. */
export async function runEslint(directory: string, config: Linter.Config[], patterns = SOURCE_PATTERNS): Promise<Report[]> {
  const eslint = new ESLint({ cwd: directory, overrideConfigFile: true, overrideConfig: config });
  return toReports(directory, await eslint.lintFiles(patterns));
}

/** Runs ESLint with `config` on every source file in `directory`, and writes every fix it makes, as `npx eslint --fix .` would. */
export async function fixWithEslint(directory: string, config: Linter.Config[]): Promise<Report[]> {
  const results = await new ESLint({ cwd: directory, overrideConfigFile: true, overrideConfig: config, fix: true }).lintFiles(SOURCE_PATTERNS);
  await ESLint.outputFixes(results);
  return toReports(directory, results);
}

/** Runs ESLint on every source file in `directory` with the `eslint.config.js` found there, as `npx eslint .` would. */
export async function runEslintWithConfigFile(directory: string): Promise<Report[]> {
  return toReports(directory, await new ESLint({ cwd: directory }).lintFiles(SOURCE_PATTERNS));
}

function toReports(directory: string, results: ESLint.LintResult[]): Report[] {
  return results.map((result) => {
    const rules = result.messages.map((message) => message.ruleId ?? `fatal: ${message.message}`);
    const warnings = result.messages.filter((message) => message.severity === 1).map((message) => message.ruleId ?? "");
    return { file: path.relative(directory, result.filePath), rules, warnings };
  });
}

/** The code block of README.md that follows `<!-- setup: <name> -->` with `name` filled in: the setup a project copies, run as written. */
export function readmeBlock(name: string): string {
  const readme = readFileSync(path.join(ROOT, "README.md"), "utf8");
  const match = new RegExp(`<!-- setup: ${name} -->\\n\`\`\`\\w+\\n([\\s\\S]*?)\`\`\`\\n`).exec(readme);
  if (!match) throw new Error(`README.md has no setup block named ${name}`);
  return match[1];
}

/** Runs `lint` on a fresh copy of `fixtureDirectory`, changed as `setup` says, and removes the copy afterwards. */
export async function onFixtures<T>(fixtureDirectory: string, lint: LintRun<T>, setup: FixtureSetup = {}): Promise<T> {
  const work = copyFixtures(fixtureDirectory);
  try {
    prepareFixtures(work.dir, setup);
    return await lint(work.dir);
  } finally {
    work.dispose();
  }
}

function prepareFixtures(directory: string, { eslintConfig, prepare }: FixtureSetup): void {
  if (eslintConfig) writeFileSync(path.join(directory, "eslint.config.js"), eslintConfig);
  prepare?.(directory);
}

/** A copy of `fixtureDirectory` under `test/work/`, removed by `dispose`. */
export function copyFixtures(fixtureDirectory: string): WorkDirectory {
  const work = workDirectory({});
  cpSync(fixtureDirectory, work.dir, { recursive: true });
  return work;
}

/** A fresh directory under `test/work/` holding `files`, removed by `dispose`. */
export function workDirectory(files: Record<string, string>): WorkDirectory {
  mkdirSync(WORK, { recursive: true });
  const directory = mkdtempSync(path.join(WORK, "case-"));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(path.join(directory, name, ".."), { recursive: true });
    writeFileSync(path.join(directory, name), text);
  }
  return { dir: directory, dispose: () => rmSync(directory, { recursive: true, force: true }) };
}

/** The rules matching `related` that each file in `reports` got, sorted, leaving out the files that got none. */
export function relatedReports(reports: Report[], related: RegExp): Record<string, string[]> {
  const byFile = reports.map((report) => [report.file, report.rules.filter((rule) => related.test(rule)).toSorted(compareCodeUnits)] as const);
  return Object.fromEntries(byFile.filter(([, rules]) => rules.length > 0).toSorted(([a], [b]) => a.localeCompare(b)));
}

export function assertNoParseErrors(reports: Report[]): void {
  for (const report of reports) assert.ok(report.rules.every((rule) => !rule.startsWith("fatal")), `${report.file}: ${report.rules.join(", ")}`);
}

/** Asserts that each of `messages` is an error that offers neither a fix nor a suggestion. */
export function assertErrorsWithoutFixOrSuggestion(messages: Linter.LintMessage[]): void {
  for (const message of messages) assertErrorWithoutFixOrSuggestion(message);
}

function assertErrorWithoutFixOrSuggestion(message: Linter.LintMessage): void {
  assert.equal(message.severity, 2, message.ruleId ?? "");
  assert.equal(message.fix, undefined, `${message.ruleId} has a fix`);
  assert.equal(message.suggestions, undefined, `${message.ruleId} has a suggestion`);
}
