/**
 * What the tests of the plugin against its catalogs, configs and docs share: the docs they read, the registered rules, which
 * config a rule's prefix names, and how to read a markdown table and a config's rules.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

import type { Linter } from "eslint";

import plugin from "../src/index.ts";
import { AI_RULE_PREFIX, JSDOC_RULE_PREFIX, NODE_RULE_PREFIX, PACKAGE_JSON_RULE_PREFIX, REACT_RULE_PREFIX, TYPESCRIPT_RULE_PREFIX } from "../src/lib/define-rule.ts";
import type { FixRow } from "./catalog.types.ts";
import type { OxlintConfig } from "./configs.types.ts";
import type { RegisteredRule } from "./plugin-support.types.ts";
import { ROOT } from "./support.ts";
import type { OxlintRule } from "./unicorn-rules.types.ts";

const OXLINT = path.join(ROOT, "node_modules", "oxlint", "bin", "oxlint");

export const catalog = readFileSync(path.join(ROOT, "docs", "catalog.md"), "utf8");
export const aiCatalog = readFileSync(path.join(ROOT, "docs", "catalog-ai.md"), "utf8");
export const typescriptCatalog = readFileSync(path.join(ROOT, "docs", "catalog-typescript.md"), "utf8");
export const nodeCatalog = readFileSync(path.join(ROOT, "docs", "catalog-node.md"), "utf8");
export const reactCatalog = readFileSync(path.join(ROOT, "docs", "catalog-react.md"), "utf8");
export const jsdocCatalog = readFileSync(path.join(ROOT, "docs", "catalog-jsdoc.md"), "utf8");
export const packageJsonCatalog = readFileSync(path.join(ROOT, "docs", "catalog-package-json.md"), "utf8");
export const filesCatalog = readFileSync(path.join(ROOT, "docs", "catalog-files.md"), "utf8");
export const browserCatalog = readFileSync(path.join(ROOT, "docs", "catalog-browser.md"), "utf8");
export const unicornCatalog = readFileSync(path.join(ROOT, "docs", "catalog-unicorn.md"), "utf8");
export const readme = readFileSync(path.join(ROOT, "README.md"), "utf8");
export const rules = plugin.rules as unknown as Record<string, RegisteredRule>;
export const isAiRule = (name: string) => name.startsWith(AI_RULE_PREFIX);
export const isNodeRule = (name: string) => name.startsWith(NODE_RULE_PREFIX);
export const isReactRule = (name: string) => name.startsWith(REACT_RULE_PREFIX);
export const isTypescriptRule = (name: string) => name.startsWith(TYPESCRIPT_RULE_PREFIX);
export const isJsdocRule = (name: string) => name.startsWith(JSDOC_RULE_PREFIX);
export const isPackageJsonRule = (name: string) => name.startsWith(PACKAGE_JSON_RULE_PREFIX);
export const isLanguageRule = (name: string) => isTypescriptRule(name) || isNodeRule(name) || isReactRule(name) || isJsdocRule(name) || isPackageJsonRule(name);

/** The opt-in language configs whose rules have sources of their own: the config, its rule folder, its catalog and its sources' titles. */
export const LANGUAGES = [
  { config: "typescript", isRule: isTypescriptRule, catalog: typescriptCatalog, catalogFile: "docs/catalog-typescript.md", entry: /TS-\d{2}/, titles: /Programming TypeScript|JavaScript: The Definitive Guide|Defect measured in/ },
  { config: "node", isRule: isNodeRule, catalog: nodeCatalog, catalogFile: "docs/catalog-node.md", entry: /NODE-\d{2}/, titles: /Distributed Systems with Node\.js|JavaScript: The Definitive Guide/ },
  { config: "react", isRule: isReactRule, catalog: reactCatalog, catalogFile: "docs/catalog-react.md", entry: /RCT-\d{2}/, titles: /Learn React with TypeScript/ },
  { config: "jsdoc", isRule: isJsdocRule, catalog: jsdocCatalog, catalogFile: "docs/catalog-jsdoc.md", entry: /DOC-\d{2}/, titles: /Clean Code, 2nd Edition/ },
  { config: "package-json", isRule: isPackageJsonRule, catalog: packageJsonCatalog, catalogFile: "docs/catalog-package-json.md", entry: /PKG-\d{2}/, titles: /npm Docs|RFC 8259/ },
] as const;

/** Where the doc page of the rule `name` is, by the config its prefix names. */
export function documentPath(name: string): string {
  if (isAiRule(name)) return `docs/rules/ai/${name}.md`;
  const language = LANGUAGES.find((candidate) => candidate.isRule(name));
  return language ? `docs/rules/${language.config}/${name}.md` : `docs/rules/${name}.md`;
}

/**
 * The cells of `line`, a markdown table row. A `|` inside a cell is written `\\|`, as GitHub tables need, so only an
 * unescaped `|` ends one.
 */
export function tableCells(line: string): string[] {
  return line.split(/(?<!\\)\|/).slice(1, -1).map((cell) => cell.trim());
}

export function rulesOf(config: Linter.Config[]): Record<string, unknown> {
  return Object.assign({}, ...config.map((entry) => entry.rules ?? {}));
}

/** The rules Oxlint turns on when nothing configures it, from its native `unicorn` plugin. */
export function nativeUnicornDefaults(): string[] {
  const listed = spawnSync(process.execPath, [OXLINT, "--rules", "--format", "json"], { encoding: "utf8", maxBuffer: 10 ** 8 });
  assert.equal(listed.status, 0, listed.stderr);
  const all: OxlintRule[] = JSON.parse(listed.stdout);
  return all.filter((rule) => rule.scope === "unicorn" && rule.default).map((rule) => rule.value);
}

/** `row` says "no fix", and its rule has none. */
export function assertNoFix(row: FixRow): void {
  assert.equal(row.fix, "no fix", row.name);
  assert.equal(rules[row.name].meta.fixable, undefined, `${row.name} should have no fix`);
}

/** Every rule the Oxlint `config` turns on, at its top level and in its `overrides`. */
export function oxlintRulesOf(config: OxlintConfig): Record<string, unknown> {
  return Object.assign({}, config.rules ?? {}, ...(config.overrides ?? []).map((override) => override.rules));
}
