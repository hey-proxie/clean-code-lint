/**
 * The plugin's rule docs and messages:
 * - every rule has its doc page, with "Why there is no autofix" exactly when it has no fix;
 * - every message gives the problem, why it matters (for an `ai` rule, the AI pattern and its harm) and the refactor;
 * - no message, page or guide presents the rules as a book's: a source is one short line on a page, and a list in the README.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

import { PACKAGE_NAME } from "../src/lib/define-rule.ts";
import { catalog, documentPath, isAiRule, isLanguageRule, LANGUAGES, readme, rules } from "./plugin-support.ts";
import type { LanguageRule, Rule } from "./rule-documentation.types.ts";
import { ROOT } from "./support.ts";

function languageRules(): LanguageRule[] {
  return LANGUAGES.flatMap((language) => Object.entries(rules).filter(([ruleName]) => language.isRule(ruleName)).map(([name, rule]) => ({ language, name, rule })));
}

describe("the rule docs and messages", () => {
  const aiRules = Object.entries(rules).filter(([ruleName]) => isAiRule(ruleName));
  for (const [name, rule] of aiRules) {
    it(`${name} has its doc page under docs/rules/ai/, with the ai sections`, () => {
      const page = path.join(ROOT, "docs", "rules", "ai", `${name}.md`);
      assert.ok(existsSync(page), `docs/rules/ai/${name}.md is missing`);
      const document = readFileSync(page, "utf8");
      assert.match(document, new RegExp(String.raw`^# clean-code/${name}\n`));
      assert.match(document, /\n- \*\*Config:\*\* `ai`\n/);
      assert.match(document, /\n## The AI pattern\n/);
      assert.match(document, /\n\*\*Language basis:\*\* (universal|JS\/TS-specific)\. \S/);
      assert.match(document, /\n## What it reports\n/);
      assert.match(document, /\n## Examples\n/);
      assert.match(document, /\n## Why there is no autofix\n/);
      assert.equal(rule.meta.fixable, undefined);
      assert.equal(rule.meta.docs.url, `https://unpkg.com/${PACKAGE_NAME}/docs/rules/ai/${name}.md`);
    });

    it(`${name}: every message names the problem, the AI pattern and its harm, and the refactor`, () => {
      for (const message of Object.values(rule.meta.messages)) {
        assert.match(message, /^.+ AI pattern AI-\d{2}, [^:]+: .+ Refactor: .+$/s);
      }
    });
  }

  it("ai-no-ceremonial-catch's doc explains where it departs from its source's Java delete() example", () => {
    const document = readFileSync(path.join(ROOT, "docs", "rules", "ai", "ai-no-ceremonial-catch.md"), "utf8");
    const start = document.indexOf("\n## Where this departs from its source\n");
    assert.notEqual(start, -1, "the doc has no \"Where this departs from its source\" section");
    const section = document.slice(start);
    assert.match(section, /delete\(\)/);
    assert.match(section, /Java/);
    assert.match(section, /checked exception/);
  });

  for (const [name, rule] of Object.entries(rules)) {
    it(`${name}: its page and its description present no book, and its page quotes none`, () => {
      const document = readFileSync(path.join(ROOT, documentPath(name)), "utf8");
      assert.doesNotMatch(document, /\bbooks?\b|bookCTX/i);
      assert.doesNotMatch(document, /^>/m);
      assertNamesNoSource(rule.meta.docs.description);
    });
  }

  it("the README names Clean Code, 2nd Edition once, under Sources, and presents no book", () => {
    assert.equal(readme.split("*Clean Code, 2nd Edition*").length, 2);
    assert.ok(readme.indexOf("*Clean Code, 2nd Edition*") > readme.indexOf("\n## Sources\n"));
    assert.doesNotMatch(readme, /\bbooks?\b|bookCTX/i);
  });

  for (const languageRule of languageRules()) testLanguageRule(languageRule);

  const otherRules = Object.entries(rules).filter(([ruleName]) => !isAiRule(ruleName) && !isLanguageRule(ruleName));
  for (const [name, rule] of otherRules) {
    it(`${name} has its doc page, with the sections its fix calls for`, () => {
      const page = path.join(ROOT, "docs", "rules", `${name}.md`);
      assert.ok(existsSync(page), `docs/rules/${name}.md is missing`);
      const document = readFileSync(page, "utf8");
      assert.match(document, new RegExp(String.raw`^# clean-code/${name}\n`));
      assertReasonAndSource(document);
      assert.match(document, /\n## What it reports\n/);
      assert.match(document, /\n## Examples\n/);
      if (rule.meta.fixable) assert.match(document, /\n## Fix\n/);
      else assert.match(document, /\n## Why there is no autofix\n/);
      assert.equal(rule.meta.docs.url, `https://unpkg.com/${PACKAGE_NAME}/docs/rules/${name}.md`);
    });

    testReason(name, rule, catalog);
  }
});

/** The tests of the language rule `rule` named `name`: its doc page under the config of `language`, its messages and its source. */
function testLanguageRule({ language, name, rule }: LanguageRule): void {
  it(`${name} has its doc page under docs/rules/${language.config}/, with its reason and its source`, () => {
    const page = path.join(ROOT, documentPath(name));
    assert.ok(existsSync(page), `${documentPath(name)} is missing`);
    const document = readFileSync(page, "utf8");
    assert.match(document, new RegExp(String.raw`^# clean-code/${name}\n`));
    assert.match(document, new RegExp(`\\n- \\*\\*Config:\\*\\* \`${language.config}\`\\n`));
    assert.match(document, new RegExp(String.raw`\n- \*\*Catalog entry:\*\* ${language.entry.source} in `));
    assertReasonAndSource(document);
    assert.match(document, /\n## What it reports\n/);
    assert.match(document, /\n## Examples\n/);
    assert.match(document, /\n## Why there is no autofix\n/);
    assert.equal(rule.meta.fixable, undefined);
    assert.equal(rule.meta.docs.url, `https://unpkg.com/${PACKAGE_NAME}/${documentPath(name)}`);
  });

  it(`${name}: its source is one of the ${language.config} sources`, () => assert.match(rule.meta.docs.source?.title ?? "", language.titles));

  testReason(name, rule, language.catalog);
}

/** The tests of the reason `rule` named `name` gives, and of its source, an entry of `sourceCatalog` that names the rule. */
function testReason(name: string, rule: Rule, sourceCatalog: string): void {
  it(`${name}: every message gives the problem, why it matters and the refactor, and names no source`, () => {
    assert.ok(rule.meta.docs.why);
    for (const message of Object.values(rule.meta.messages)) {
      assert.match(message, /^.+ Why: .+ Refactor: .+$/s);
      assertNamesNoSource(message);
    }
  });

  it(`${name}: each entry its source names is in the catalog, and names the rule`, () => {
    const entries = (rule.meta.docs.source?.entry ?? "").split(", ");
    for (const entry of entries) {
      const [, rulesPart] = catalogEntry(sourceCatalog, entry).split(/\*\*Rules?:\*\*/, 2);
      assert.ok(rulesPart?.includes(`\`${name}\``), `${entry} does not name ${name}`);
    }
  });
}

/** The text of `entry` in `sourceCatalog`, from its heading to the next one. */
function catalogEntry(sourceCatalog: string, entry: string): string {
  const start = sourceCatalog.search(new RegExp(String.raw`\n#{3,4} ${entry} · `));
  assert.notEqual(start, -1, `the catalog has no entry ${entry}`);
  return sourceCatalog.slice(start + 1).split(/\n#{2,4} /, 1)[0];
}

function assertReasonAndSource(document: string): void {
  assert.match(document, /\n- \*\*Source:\*\* \*\S/);
  assert.match(document, /\n## Why it matters\n\n[^>#\s]/);
}

function assertNamesNoSource(text: string): void {
  assert.doesNotMatch(text, /\bbooks?\b|bookCTX|Clean Code/i);
}
