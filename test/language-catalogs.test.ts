/** The plugin against its language catalogs: every `ts-`, `node-`, `react-` and `jsdoc-` rule is in its catalog's rule table, and each `third-party` row is in the config it names. */
import { compareCodeUnits } from "../src/lib/code-unit-order.ts";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import plugin from "../src/index.ts";
import { PLUGIN_PREFIX, TYPESCRIPT_RULES } from "../src/configs.ts";
import { JSDOC_RULES, JSDOC_SYNTAX_RULES, JSDOC_TS_RULES } from "../src/opt-in-rules.ts";
import { catalog, isJsdocRule, isNodeRule, isReactRule, isTypescriptRule, jsdocCatalog, nodeCatalog, reactCatalog, rules, rulesOf, tableCells, typescriptCatalog, assertNoFix } from "./plugin-support.ts";
import type { ConfiguredRow, LanguageRow } from "./catalog.types.ts";

/** The rows of the "The rule set at a glance" table in `languageCatalog` that name a rule. */
function languageTable(languageCatalog: string): LanguageRow[] {
  const section = languageCatalog.slice(languageCatalog.indexOf("## The rule set at a glance"), languageCatalog.indexOf("## Entries"));
  return section.split("\n").filter((line) => /^\| `/.test(line)).map((line) => {
    const [name, entry, config, ruleClass, fix] = tableCells(line);
    return { name: name.replaceAll("`", ""), entry, config, ruleClass, fix };
  });
}

/** The rule of `row` is in `config`, with no fix, and needs no type information. */
function assertSyntaxRuleWithoutFix(row: ConfiguredRow, config: string): void {
  assert.equal(row.config, config, row.name);
  assertNoFix(row);
  assert.equal(rules[row.name].meta.docs.requiresTypeChecking, false, `${row.name} should need no type information`);
}

describe("the typescript catalog", () => {
  const table = languageTable(typescriptCatalog);

  it("lists exactly the registered ts- rules, each a syntax rule in typescript with no fix", () => {
    const syntaxRows = table.filter((row) => row.ruleClass === "syntax");
    assert.deepEqual(syntaxRows.map((row) => row.name).toSorted(compareCodeUnits), Object.keys(rules).filter(isTypescriptRule).toSorted(compareCodeUnits));
    for (const row of syntaxRows) assertSyntaxRuleWithoutFix(row, "typescript");
  });

  it("its built-in row is in typescript, and typescript has no other rule but the ts- rules", () => {
    const builtIn = table.filter((row) => row.ruleClass === "built-in");
    assert.deepEqual(builtIn.map((row) => [row.name, row.config]), [["eqeqeq", "typescript"]]);
    const expected = [...builtIn.map((row) => row.name), ...TYPESCRIPT_RULES.map((name) => `${PLUGIN_PREFIX}/${name}`)];
    const ruleNames = Object.keys(rulesOf(plugin.configs.typescript));
    assert.deepEqual(ruleNames.toSorted(compareCodeUnits), expected.toSorted(compareCodeUnits));
  });

  it("each third-party row is in the config it names, and each extended config has exactly the rules its rows name", () => {
    const thirdParty = table.filter((row) => row.ruleClass === "third-party");
    const named = (config: string) => thirdParty.filter((row) => row.config === config).map((row) => row.name);
    const configs = [...new Set(thirdParty.map((row) => row.config))];
    assert.deepEqual(configs.toSorted(compareCodeUnits), ["recommended", "typescript-extended", "typescript-extended-type-checked"]);
    assert.deepEqual(named("recommended").filter((name) => !Object.hasOwn(rulesOf(plugin.configs.recommended), name)), []);
    const extendedRuleNames = Object.keys(rulesOf(plugin.configs["typescript-extended"]));
    assert.deepEqual(extendedRuleNames.toSorted(compareCodeUnits), named("typescript-extended").toSorted(compareCodeUnits));
    const typeChecked = [...named("typescript-extended"), ...named("typescript-extended-type-checked")];
    const typeCheckedRuleNames = Object.keys(rulesOf(plugin.configs["typescript-extended-type-checked"]));
    assert.deepEqual(typeCheckedRuleNames.toSorted(compareCodeUnits), typeChecked.toSorted(compareCodeUnits));
  });

  it("leaves the book's catalog alone: it names no ts- rule", () => {
    assert.doesNotMatch(catalog, /`ts-/);
  });
});

describe("the node catalog", () => {
  it("lists exactly the registered node- rules, each a syntax rule in node with no fix", () => {
    const syntaxRows = languageTable(nodeCatalog).filter((row) => row.ruleClass === "syntax");
    assert.deepEqual(syntaxRows.map((row) => row.name).toSorted(compareCodeUnits), Object.keys(rules).filter(isNodeRule).toSorted(compareCodeUnits));
    for (const row of syntaxRows) assertSyntaxRuleWithoutFix(row, "node");
  });

  it("each third-party row is in node-extended, and node-extended has no rule the table does not name", () => {
    const thirdParty = languageTable(nodeCatalog).filter((row) => row.ruleClass === "third-party");
    assert.deepEqual([...new Set(thirdParty.map((row) => row.config))], ["node-extended"]);
    assert.deepEqual(Object.keys(rulesOf(plugin.configs["node-extended"])), thirdParty.map((row) => row.name));
  });

  it("leaves the book's catalog alone: it names no node- rule", () => {
    assert.doesNotMatch(catalog, /`node-/);
  });
});

describe("the react catalog", () => {
  it("lists exactly the registered react- rules, each a syntax rule in react with no fix", () => {
    const syntaxRows = languageTable(reactCatalog).filter((row) => row.ruleClass === "syntax");
    assert.deepEqual(syntaxRows.map((row) => row.name).toSorted(compareCodeUnits), Object.keys(rules).filter(isReactRule).toSorted(compareCodeUnits));
    for (const row of syntaxRows) assertSyntaxRuleWithoutFix(row, "react");
  });

  it("each third-party row is in react-extended, and react-extended has exactly the rules the table names", () => {
    const thirdParty = languageTable(reactCatalog).filter((row) => row.ruleClass === "third-party");
    assert.deepEqual([...new Set(thirdParty.map((row) => row.config))], ["react-extended"]);
    const ruleNames = Object.keys(rulesOf(plugin.configs["react-extended"]));
    assert.deepEqual(ruleNames.toSorted(compareCodeUnits), thirdParty.map((row) => row.name).toSorted(compareCodeUnits));
  });

  it("leaves the book's catalog alone: it names no react- rule", () => {
    assert.doesNotMatch(catalog, /`react-/);
  });
});

describe("the jsdoc catalog", () => {
  const table = languageTable(jsdocCatalog);

  it("every row is a rule in jsdoc, third-party or syntax, and jsdoc has exactly the rules the table names", () => {
    assert.deepEqual([...new Set(table.map((row) => [row.config, row.ruleClass].join(" ")))], ["jsdoc third-party", "jsdoc syntax"]);
    assert.deepEqual(table.map((row) => row.entry), ["DOC-01", "DOC-02", "DOC-03", "DOC-04", "DOC-05"]);
    const thirdParty = table.filter((row) => row.ruleClass === "third-party").map((row) => row.name);
    assert.deepEqual([...JSDOC_RULES, ...JSDOC_TS_RULES].map((name) => `jsdoc/${name}`).toSorted(compareCodeUnits), [...thirdParty].toSorted(compareCodeUnits));
    const configured = [...thirdParty, ...JSDOC_SYNTAX_RULES.map((name) => `${PLUGIN_PREFIX}/${name}`)];
    const ruleNames = Object.keys(rulesOf(plugin.configs.jsdoc));
    assert.deepEqual(ruleNames.toSorted(compareCodeUnits), configured.toSorted(compareCodeUnits));
  });

  it("lists exactly the registered jsdoc- rules as syntax rows, each in jsdoc with no fix", () => {
    const syntaxRows = table.filter((row) => row.ruleClass === "syntax");
    assert.deepEqual(syntaxRows.map((row) => row.name).toSorted(compareCodeUnits), Object.keys(rules).filter(isJsdocRule).toSorted(compareCodeUnits));
    assert.deepEqual(syntaxRows.map((row) => row.name).toSorted(compareCodeUnits), [...JSDOC_SYNTAX_RULES].toSorted(compareCodeUnits));
    for (const row of syntaxRows) assertSyntaxRuleWithoutFix(row, "jsdoc");
  });

  it("leaves the book's catalog alone: it names no jsdoc- rule", () => {
    assert.doesNotMatch(catalog, /`jsdoc-/);
  });

  it("quotes the book's passage on document comments, and cites ADR 0004 for why jsdoc is not in recommended", () => {
    assert.match(jsdocCatalog, /Document comments can be just as misleading, nonlocal, and dishonest as any other kind of comment\./);
    assert.match(jsdocCatalog, /ADR 0004/);
  });
});
