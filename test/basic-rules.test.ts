/** The basic rules of ESLint and typescript-eslint in `recommended`: the catalog lists exactly the ones that are on, and both linters report the same samples. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

import { BASIC_TYPESCRIPT_RULES, COMPILER_RULES, ESLINT_ONLY_BASIC_RULES, ESLINT_ONLY_COMPILER_RULES, MODERN_SYNTAX_RULES, OXLINT_CORE_NAMES, SHARED_BASIC_RULES } from "../src/basic-rules.ts";
import { borrowedSettings } from "../src/borrowed-rules.ts";
import plugin from "../src/index.ts";
import { compareCodeUnits } from "../src/lib/code-unit-order.ts";
import { recommended as oxlintRecommended } from "../src/oxlint.ts";
import { rulesOf } from "./plugin-support.ts";
import { assertNoParseErrors, onFixtures, readmeBlock, relatedReports, ROOT, runEslintWithConfigFile, runOxlint } from "./support.ts";

const page = readFileSync(path.join(ROOT, "docs/catalog-basics.md"), "utf8");
const typescriptNames = Object.keys(BASIC_TYPESCRIPT_RULES);
/** The rules whose entries stay in `docs/catalog-typescript.md`. */
const OWN_ENTRY = new Set(["no-explicit-any", "no-non-null-assertion", "triple-slash-reference"]);

/** The rules named in the first cell of the page's tables. */
function listedRules(): string[] {
  return Array.from(page.matchAll(/^\| \[`([^`]+)`\]/gm), (match) => match[1]).toSorted(compareCodeUnits);
}

/** The rule each fixture file breaks. `clean.ts` imports a value and a type from one module, which is two statements on purpose. The files of `typed-circle` break none: one of them imports only a type. The two of `mixed-circle` are a JavaScript and a TypeScript file, which need a parser each. */
const EXPECTED = {
  "src/anything.ts": ["@typescript-eslint/no-explicit-any"],
  "src/circle/order.ts": ["import-x/no-cycle"],
  "src/circle/row.ts": ["import-x/no-cycle"],
  "src/compiler.ts": ["@typescript-eslint/ban-ts-comment"],
  "src/duplicate-key.js": ["no-dupe-keys"],
  "src/errors.js": ["preserve-caught-error"],
  "src/imports.ts": ["no-duplicate-imports"],
  "src/missing.ts": ["@typescript-eslint/no-non-null-assertion"],
  "src/mixed-circle/price.js": ["import-x/no-cycle"],
  "src/mixed-circle/tax.ts": ["import-x/no-cycle"],
  "src/no-extension.ts": ["import-x/extensions"],
  "src/undescribed.ts": ["@eslint-community/eslint-comments/require-description"],
  "src/unsorted.ts": ["simple-import-sort/imports"],
};
/** The rules the fixtures are about, by either linter's name for them. */
const SAMPLED = /no-explicit-any|ban-ts-comment|no-dupe-keys|preserve-caught-error|no-duplicate-imports|no-non-null-assertion|extensions$|no-cycle$|require-description|simple-import-sort/;

describe("the basic rules", () => {
  it("ESLint and Oxlint: the README's setup reports the same samples, and nothing in clean.ts", async () => {
    const fixtures = path.join(ROOT, "test/fixtures/basic");
    const runs = await Promise.all([
      onFixtures(fixtures, runEslintWithConfigFile, { eslintConfig: readmeBlock("eslint") }),
      onFixtures(fixtures, (directory) => runOxlint(directory, [], readmeBlock("oxlint"))),
    ]);
    for (const reports of runs) {
      assertNoParseErrors(reports);
      assert.deepEqual(relatedReports(reports, SAMPLED), EXPECTED);
    }
  });

  it("are listed in the catalog, each once, and the catalog lists no other", () => {
    const listed = typescriptNames.filter((name) => !OWN_ENTRY.has(name)).map((name) => `@typescript-eslint/${name}`);
    const all = [...Object.keys(SHARED_BASIC_RULES), ...ESLINT_ONLY_BASIC_RULES, ...ESLINT_ONLY_COMPILER_RULES, ...MODERN_SYNTAX_RULES, ...listed, ...Object.keys(borrowedSettings())];
    assert.deepEqual(listedRules(), all.toSorted(compareCodeUnits));
  });

  it("are on in ESLint's recommended", () => {
    const configured = rulesOf(plugin.configs.recommended);
    const names = [...Object.keys(SHARED_BASIC_RULES), ...MODERN_SYNTAX_RULES, ...typescriptNames.map((name) => `@typescript-eslint/${name}`), ...Object.keys(borrowedSettings())];
    assert.deepEqual(names.filter((name) => !Object.hasOwn(configured, name)), []);
  });

  it("leave to TypeScript's compiler, in both linters, what it reports itself", () => {
    const eslint = plugin.configs.recommended[1].rules ?? {};
    const oxlint = oxlintRecommended.overrides[1].rules as Record<string, unknown>;
    assert.deepEqual(COMPILER_RULES.filter((name) => eslint[name] !== "off" || oxlint[name] !== "off"), []);
  });

  it("have the same settings in Oxlint, under its own names", () => {
    const oxlint = oxlintRecommended.overrides[1].rules as Record<string, unknown>;
    for (const [name, setting] of Object.entries(BASIC_TYPESCRIPT_RULES)) {
      assert.deepEqual(oxlint[OXLINT_CORE_NAMES.has(name) ? name : `typescript/${name}`], setting, name);
    }
  });
});
