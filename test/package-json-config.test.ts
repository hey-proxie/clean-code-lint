/**
 * The opt-in `package-json` config, under ESLint (Oxlint does not lint JSON files): the README's setup block, as written, on a good
 * and a bad `package.json`; each report of this plugin's two rules; and its catalog, which places every rule of
 * `eslint-plugin-package-json` once.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { describe, it } from "node:test";

import { Linter } from "eslint";
import packageJsonPlugin from "eslint-plugin-package-json";

import plugin from "../src/index.ts";
import { compareCodeUnits } from "../src/lib/code-unit-order.ts";
import { PACKAGE_JSON_RULES, PACKAGE_JSON_SYNTAX_RULES } from "../src/package-json-rules.ts";
import { packageJsonCatalog, rules, rulesOf, tableCells } from "./plugin-support.ts";
import { readmeBlock, ROOT, workDirectory } from "./support.ts";

const GOOD = { name: "orders", private: true, type: "module", engines: { node: ">=24" } };

function withNode(node: unknown): Array<string | null> {
  return ruleIds({ ...GOOD, engines: { node } });
}

function ruleIds(manifest: object): Array<string | null> {
  return lint(JSON.stringify(manifest, null, 2)).map((message) => message.ruleId);
}

/** The rule and the message of each report on `text`, as the `package.json` of a project. */
function lint(text: string): Linter.LintMessage[] {
  return new Linter().verify(text, plugin.configs["package-json"], "package.json");
}

/** The rules in the first cell of each table row between the headings `start` and `end`. */
function rowsBetween(start: string, end?: string): string[] {
  const from = packageJsonCatalog.indexOf(`\n${start}`);
  const part = packageJsonCatalog.slice(from, end ? packageJsonCatalog.indexOf(`\n${end}`) : undefined);
  return part.split("\n").filter((line) => line.startsWith("| `")).map((line) => tableCells(line)[0].replaceAll("`", ""));
}

/** The messages of the strict JSON rule `text` breaks, each without its reason. */
const strict = (text: string) => lint(text).filter((message) => message.ruleId === "clean-code/package-json-strict-json").map((message) => message.message.split(" Why:", 1)[0]);

describe("the package-json config", () => {
  it("reports nothing in a good private package.json", () => {
    assert.deepEqual(ruleIds(GOOD), []);
    assert.deepEqual(withNode("^22.18 || >=24"), []);
  });

  it("asks for engines.node as a range with an oldest version", () => {
    const reported = ["clean-code/package-json-node-version"];
    assert.deepEqual(ruleIds({ ...GOOD, engines: undefined }), reported);
    assert.deepEqual(ruleIds({ ...GOOD, engines: { npm: ">=10" } }), reported);
    for (const node of ["twenty", "*", "<26"]) assert.deepEqual(withNode(node), reported, node);
    assert.match(lint("{}").map((message) => message.message).join("\n"), /does not say which Node versions the code runs on\. Why: .+ Refactor: add `"engines"/);
  });

  it("reports a key written twice, at any depth, and JSON that npm would refuse", () => {
    const start = '{ "name": "orders", "type": "module", "private": true, "engines": { "node": ">=24" }';
    assert.deepEqual(strict(`${start}, "scripts": { "test": "a", "test": "b" } }`), ['The key "test" is written twice in this object, and only the last value counts.']);
    assert.match(strict(`${start}, }`).join(","), /^This `package\.json` is not valid JSON: /);
    assert.match(strict(`// orders\n${start} }`).join(","), /^This `package\.json` is not valid JSON: /);
  });

  it("runs eslint-plugin-package-json's rules, which are silent under a parser they do not know", () => {
    const manifest = { name: "orders", version: "one", private: true, type: "wat", dependencies: { left: "1.0.0" }, devDependencies: { left: "1.0.0" }, engines: GOOD.engines };
    assert.deepEqual(ruleIds(manifest).toSorted((first, second) => compareCodeUnits(String(first), String(second))), ["package-json/unique-dependencies", "package-json/valid-type", "package-json/valid-version"]);
  });

  it("asks for one order and for exact dev dependencies, and leaves exports and dependencies alone", () => {
    assert.deepEqual(ruleIds({ type: "module", name: "orders", private: true, engines: GOOD.engines }), ["package-json-order/order-properties"]);
    const { engines, ...start } = GOOD;
    assert.deepEqual(ruleIds({ ...start, dependencies: { right: "1.0.0", left: "^1.0.0" }, engines }), ["package-json/sort-collections"]);
    assert.deepEqual(ruleIds({ ...start, devDependencies: { left: "^1.0.0" }, engines }), ["package-json/restrict-dependency-ranges"]);
    assert.deepEqual(ruleIds({ ...start, exports: { require: "./b.cjs", default: "./a.js" }, dependencies: { left: "^1.0.0" }, engines }), []);
  });

  it("the README's setup lints package.json and leaves other JSON files alone", () => {
    const work = workDirectory({
      "eslint.config.mjs": readmeBlock("eslint-package-json"), "project/package.json": '{ "name": "orders", "private": true, "type": "module" }', "project/data.json": '{ "a": 1, "a": 2 }',
    });
    try {
      const script = `
import { ESLint } from "eslint";
const results = await new ESLint({ cwd: process.argv.at(-1) + "/project", overrideConfigFile: process.argv.at(-1) + "/eslint.config.mjs", ignore: false }).lintFiles(["."]);
console.log(JSON.stringify(results.flatMap((result) => result.messages.map((message) => [result.filePath.split("/").at(-1), message.ruleId]))));
`;
      assert.deepEqual(runInRepository(script, work.dir), [["package.json", "clean-code/package-json-node-version"]]);
    } finally {
      work.dispose();
    }
  });

  it("without eslint-plugin-package-json, linting package.json says to install it", () => {
    const script = `
import { registerHooks } from "node:module";
registerHooks({ resolve(specifier, context, next) {
  if (specifier === "eslint-plugin-package-json") throw Object.assign(new Error("Cannot find module"), { code: "MODULE_NOT_FOUND" });
  return next(specifier, context);
} });
const { default: cleanCode } = await import("@hey-proxie/clean-code-lint");
const { Linter } = await import("eslint");
console.log(JSON.stringify(new Linter().verify("{}", cleanCode.configs["package-json"], "package.json").map((message) => message.message)));
`;
    assert.match(String(runInRepository(script, "")), /The package-json config needs eslint-plugin-package-json: npm install --save-dev eslint-plugin-package-json/);
  });
});

/** What `script`, run in this repository with `argument`, prints as JSON. */
function runInRepository(script: string, argument: string): unknown {
  const run = spawnSync(process.execPath, ["--input-type=module", "-e", script, "script", argument], { cwd: ROOT, encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  return JSON.parse(run.stdout);
}

describe("the package-json catalog", () => {
  const inConfig = rowsBetween("## The rule set at a glance", "## Entries");

  it("lists exactly the rules the config turns on, with no fix in this plugin's own", () => {
    const names = [...PACKAGE_JSON_SYNTAX_RULES, ...Object.values(PACKAGE_JSON_RULES).flat().map((name) => `package-json/${name}`)];
    assert.deepEqual(inConfig, names);
    const ruleNames = Object.keys(rulesOf(plugin.configs["package-json"])).map((name) => name.replace("clean-code/", "").replace("package-json-order/", "package-json/"));
    assert.deepEqual(ruleNames.toSorted(compareCodeUnits), names.toSorted(compareCodeUnits));
    for (const name of PACKAGE_JSON_SYNTAX_RULES) assert.equal(rules[name].meta.fixable, undefined, name);
  });

  it("places every rule of the installed plugin exactly once", () => {
    const current = Object.entries(packageJsonPlugin.rules).filter(([, rule]) => !rule.meta?.deprecated).map(([name]) => `package-json/${name}`);
    const placed = [...inConfig.filter((name) => name.includes("/")), ...rowsBetween("## Left out")];
    assert.deepEqual(placed.toSorted(compareCodeUnits), current.toSorted(compareCodeUnits));
  });
});
