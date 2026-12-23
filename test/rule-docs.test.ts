/**
 * The plugin's rule docs and messages:
 * - every rule has its doc page, with "Why there is no autofix" exactly when it has no fix;
 * - every message gives the problem, why it matters (for an `ai` rule, the AI pattern and its harm) and the refactor;
 * - no message, page or guide presents the rules as a book's: a source is one short line on a page, and a list in the README.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PACKAGE_NAME } from "../src/lib/define-rule.ts";
import { LANGUAGES, catalog, docPath, isAiRule, isLanguageRule, readme, rules } from "./plugin-support.ts";
import { ROOT } from "./support.ts";

type Rule = (typeof rules)[string];

/** A rule of one of the opt-in language configs, with its language. */
interface LanguageRule {
  language: (typeof LANGUAGES)[number];
  name: string;
  rule: Rule;
}

function languageRules(): LanguageRule[] {
  return LANGUAGES.flatMap((language) => Object.entries(rules).filter(([ruleName]) => language.isRule(ruleName)).map(([name, rule]) => ({ language, name, rule })));
}

describe("the rule docs and messages", () => {
  for (const [name, rule] of Object.entries(rules).filter(([ruleName]) => isAiRule(ruleName))) {
    it(`${name} has its doc page under docs/rules/ai/, with the ai sections`, () => {
      const path = join(ROOT, "docs", "rules", "ai", `${name}.md`);
      assert.ok(existsSync(path), `docs/rules/ai/${name}.md is missing`);
      const doc = readFileSync(path, "utf8");
      assert.match(doc, new RegExp(`^# clean-code/${name}\\n`));
      assert.match(doc, /\n- \*\*Config:\*\* `ai`\n/);
      assert.match(doc, /\n## The AI pattern\n/);
      assert.match(doc, /\n\*\*Language basis:\*\* (universal|JS\/TS-specific)\. \S/);
      assert.match(doc, /\n## What it reports\n/);
      assert.match(doc, /\n## Examples\n/);
      assert.match(doc, /\n## Why there is no autofix\n/);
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
    const doc = readFileSync(join(ROOT, "docs", "rules", "ai", "ai-no-ceremonial-catch.md"), "utf8");
    const start = doc.indexOf("\n## Where this departs from its source\n");
    assert.notEqual(start, -1, "the doc has no \"Where this departs from its source\" section");
    const section = doc.slice(start);
    assert.match(section, /delete\(\)/);
    assert.match(section, /Java/);
    assert.match(section, /checked exception/);
  });

  for (const [name, rule] of Object.entries(rules)) {
    it(`${name}: its page and its description present no book, and its page quotes none`, () => {
      const doc = readFileSync(join(ROOT, docPath(name)), "utf8");
      assert.doesNotMatch(doc, /\bbooks?\b|bookCTX/i);
      assert.doesNotMatch(doc, /^>/m);
      assertNamesNoSource(rule.meta.docs.description);
    });
  }

  it("the README names Clean Code, 2nd Edition once, under Sources, and presents no book", () => {
    assert.equal(readme.split("*Clean Code, 2nd Edition*").length, 2);
    assert.ok(readme.indexOf("*Clean Code, 2nd Edition*") > readme.indexOf("\n## Sources\n"));
    assert.doesNotMatch(readme, /\bbooks?\b|bookCTX/i);
  });

  for (const languageRule of languageRules()) testLanguageRule(languageRule);

  for (const [name, rule] of Object.entries(rules).filter(([ruleName]) => !isAiRule(ruleName) && !isLanguageRule(ruleName))) {
    it(`${name} has its doc page, with the sections its fix calls for`, () => {
      const path = join(ROOT, "docs", "rules", `${name}.md`);
      assert.ok(existsSync(path), `docs/rules/${name}.md is missing`);
      const doc = readFileSync(path, "utf8");
      assert.match(doc, new RegExp(`^# clean-code/${name}\\n`));
      assertReasonAndSource(doc);
      assert.match(doc, /\n## What it reports\n/);
      assert.match(doc, /\n## Examples\n/);
      if (rule.meta.fixable) assert.match(doc, /\n## Fix\n/);
      else assert.match(doc, /\n## Why there is no autofix\n/);
      assert.equal(rule.meta.docs.url, `https://unpkg.com/${PACKAGE_NAME}/docs/rules/${name}.md`);
    });

    testReason(name, rule, catalog);
  }
});

/** The tests of the language rule `rule` named `name`: its doc page under the config of `language`, its messages and its source. */
function testLanguageRule({ language, name, rule }: LanguageRule): void {
  it(`${name} has its doc page under docs/rules/${language.config}/, with its reason and its source`, () => {
    const path = join(ROOT, docPath(name));
    assert.ok(existsSync(path), `${docPath(name)} is missing`);
    const doc = readFileSync(path, "utf8");
    assert.match(doc, new RegExp(`^# clean-code/${name}\\n`));
    assert.match(doc, new RegExp(`\\n- \\*\\*Config:\\*\\* \`${language.config}\`\\n`));
    assert.match(doc, new RegExp(`\\n- \\*\\*Catalog entry:\\*\\* ${language.entry.source} in `));
    assertReasonAndSource(doc);
    assert.match(doc, /\n## What it reports\n/);
    assert.match(doc, /\n## Examples\n/);
    assert.match(doc, /\n## Why there is no autofix\n/);
    assert.equal(rule.meta.fixable, undefined);
    assert.equal(rule.meta.docs.url, `https://unpkg.com/${PACKAGE_NAME}/${docPath(name)}`);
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
    for (const entry of (rule.meta.docs.source?.entry ?? "").split(", ")) {
      const [, rulesPart] = catalogEntry(sourceCatalog, entry).split(/\*\*Rules?:\*\*/);
      assert.ok(rulesPart?.includes(`\`${name}\``), `${entry} does not name ${name}`);
    }
  });
}

/** The text of `entry` in `sourceCatalog`, from its heading to the next one. */
function catalogEntry(sourceCatalog: string, entry: string): string {
  const start = sourceCatalog.indexOf(`\n#### ${entry} · `);
  assert.notEqual(start, -1, `the catalog has no entry ${entry}`);
  return sourceCatalog.slice(start + 1).split(/\n#{2,4} /)[0];
}

function assertReasonAndSource(doc: string): void {
  assert.match(doc, /\n- \*\*Source:\*\* \*\S/);
  assert.match(doc, /\n## Why it matters\n\n[^>#\s]/);
}

function assertNamesNoSource(text: string): void {
  assert.doesNotMatch(text, /\bbooks?\b|bookCTX|Clean Code/i);
}
