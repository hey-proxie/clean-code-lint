/**
 * The opt-in `css`, `json` and `html` configs, under ESLint (Oxlint does not lint these files): what each reports, that the README's
 * setup block works as written, what a missing plugin says, and their catalog, which places every rule of the three plugins once.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { describe, it } from "node:test";

import css from "@eslint/css";
import json from "@eslint/json";
import markdown from "@eslint/markdown";
import html from "@html-eslint/eslint-plugin";
import { ESLint, Linter } from "eslint";

import { CSS_RULES, HTML_RULES, JSON_RULES, MARKDOWN_RULES } from "../src/file-rules.ts";
import plugin from "../src/index.ts";
import { compareCodeUnits } from "../src/lib/code-unit-order.ts";
import { filesCatalog, readme, rulesOf, tableCells } from "./plugin-support.ts";
import { readmeBlock, ROOT, workDirectory } from "./support.ts";

const ENTRIES: Record<string, readonly string[]> = { ...CSS_RULES, ...JSON_RULES, ...HTML_RULES, ...MARKDOWN_RULES };
const GOOD_PAGE = '<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><title>Orders</title></head><body><h1>Orders</h1>BODY</body></html>\n';

/** The rules reported for a good page with `body` in it. */
function reportedInPage(body: string): Array<string | null> {
  return reported("page.html", GOOD_PAGE.replace("BODY", () => body));
}

/** The rule of each report on `text`, as the file `file`, with every config of the README's setup on. */
function reported(file: string, text: string): Array<string | null> {
  const { recommended, css: cssConfig, json: jsonConfig, html: htmlConfig, markdown: markdownConfig } = plugin.configs;
  const messages = new Linter().verify(text, [...recommended, ...cssConfig, ...jsonConfig, ...htmlConfig, ...markdownConfig], file);
  assert.deepEqual(messages.filter((message) => message.fatal || message.ruleId === null), []);
  return messages.map((message) => message.ruleId).toSorted((first, second) => compareCodeUnits(String(first), String(second)));
}

describe("the css config", () => {
  it("reports what a browser skips, but not a custom property that another file defines", () => {
    assert.deepEqual(reported("page.css", ".order { color: var(--accent); }\n"), []);
    assert.deepEqual(reported("page.css", ".order { colr: red; }\n"), ["css/no-invalid-properties"]);
    assert.deepEqual(reported("page.css", "@media (min-width: 900px) and (max-width: 600px) { .order { color: red; } }\n"), ["unicorn/no-conflicting-constraints"]);
  });

  it("reports a value the next line resets, !important, transition: all and an abbreviated name", () => {
    assert.deepEqual(reported("page.css", ".order { margin-top: 1px; margin: 0; }\n"), ["unicorn/no-shorthand-property-overrides"]);
    assert.deepEqual(reported("page.css", ".order { color: red !important; transition: all 1s; }\n"), ["css/no-important", "unicorn/no-transition-all"]);
    assert.deepEqual(reported("page.css", ".order-btn { color: red; }\n"), ["unicorn/name-replacements"]);
  });

  it("reports a name without renaming it, because other files use it", () => {
    const text = ".order-btn { color: red; }\n";
    assert.equal(new Linter().verifyAndFix(text, plugin.configs.css, "page.css").output, text);
  });
});

describe("the json config", () => {
  it("reports a key written twice and a number that changes when it is read", () => {
    assert.deepEqual(reported("data.json", '{ "id": 1, "name": "a" }\n'), []);
    assert.deepEqual(reported("data.json", '{ "id": 1, "id": 2 }\n'), ["json/no-duplicate-keys"]);
    assert.deepEqual(reported("data.json", '{ "id": 12345678901234567890 }\n'), ["json/no-unsafe-values"]);
  });

  it("reads each kind of file by its own grammar", () => {
    const commented = '{\n  // the build\n  "id": 1,\n  "id": 2,\n}\n';
    for (const file of ["tsconfig.json", "ui/tsconfig.build.json", "data.jsonc", ".vscode/settings.json"]) assert.deepEqual(reported(file, commented), ["json/no-duplicate-keys"], file);
    assert.deepEqual(reported("data.json5", "{ id: 1, id: 2 }\n"), ["json/no-duplicate-keys"]);
    assert.match(new Linter().verify(commented, plugin.configs.json, "data.json")[0].message, /Parsing error/);
  });

  it("leaves package.json and package-lock.json alone", async () => {
    const eslint = new ESLint({ overrideConfigFile: true, overrideConfig: plugin.configs.json });
    assert.deepEqual(await Promise.all(["package.json", "package-lock.json", "data.json"].map((file) => eslint.isPathIgnored(file))), [true, true, false]);
  });
});

describe("the html config", () => {
  it("reports nothing in a good page, and what is missing in a bare one", () => {
    assert.deepEqual(reportedInPage("<p>None yet.</p>"), []);
    assert.deepEqual(reported("page.html", "<html><head></head><body></body></html>\n"), ["html/require-doctype", "html/require-lang", "html/require-meta-charset", "html/require-title"]);
  });

  it("reports what stops someone using it, and what the browser ignores", () => {
    assert.deepEqual(reportedInPage('<img src="a.png">'), ["html/require-img-alt"]);
    assert.deepEqual(reportedInPage("<button>Send</button>"), ["html/require-button-type"]);
    const policy = '<meta http-equiv="Content-Security-Policy" content="frame-ancestors none">';
    assert.deepEqual(reported("page.html", GOOD_PAGE.replace("<title>", () => `${policy}<title>`).replace("BODY", "")), ["unicorn/no-ineffective-csp-directives"]);
  });
});

describe("the markdown config", () => {
  it("reports a link that goes nowhere, a skipped heading and a row that is cut off, and nothing in a good page", () => {
    assert.deepEqual(reported("page.md", "# Orders\n\n## Open\n\nSee [closed](#closed).\n\n## Closed\n"), []);
    assert.deepEqual(reported("page.md", "# Orders\n\nSee [closed](#closed) and [open][open].\n"), ["markdown/no-missing-label-refs", "markdown/no-missing-link-fragments"]);
    assert.deepEqual(reported("page.md", "# Orders\n\n### Open\n"), ["markdown/heading-increment"]);
    assert.deepEqual(reported("page.md", "# Orders\n\n| Id |\n| --- |\n| 1 | open |\n"), ["markdown/table-column-count"]);
  });
});

/** Prints the messages of linting one file of each kind when `process.argv` names the only package that is missing. */
const WITHOUT_PACKAGE = `
import { registerHooks } from "node:module";
const missing = process.argv.at(-1);
registerHooks({ resolve(specifier, context, next) {
  if (specifier === missing) throw Object.assign(new Error("Cannot find module"), { code: "MODULE_NOT_FOUND" });
  return next(specifier, context);
} });
const { default: cleanCode } = await import("@hey-proxie/clean-code-lint");
const { Linter } = await import("eslint");
function lint(name, text) {
  try {
    return new Linter().verify(text, cleanCode.configs[name], name === "markdown" ? "file.md" : "file." + name).map((message) => message.message).join();
  } catch (error) {
    return error.message;
  }
}
console.log(JSON.stringify({ css: lint("css", "a { color: red; }"), json: lint("json", "{}"), html: lint("html", "<p>a</p>"), markdown: lint("markdown", "# A") }));
`;

/** The configs whose message, when `missing` is the only package that is not installed, says to install it. */
function configsThatAskFor(missing: string): string[] {
  return Object.entries(withoutPackage(missing)).filter(([name, message]) => message.includes(`The ${name} config needs ${missing}: npm install --save-dev ${missing}`)).map(([name]) => name);
}

function withoutPackage(missing: string): Record<string, string> {
  const run = spawnSync(process.execPath, ["--input-type=module", "-e", WITHOUT_PACKAGE, "script", missing], { cwd: ROOT, encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  return JSON.parse(run.stdout);
}

describe("the css, json and html configs together", () => {
  it("say which plugin to install when it is missing, and need no other", () => {
    assert.deepEqual(configsThatAskFor("@eslint/css"), ["css"]);
    assert.deepEqual(configsThatAskFor("@eslint/json"), ["json"]);
    assert.deepEqual(configsThatAskFor("@html-eslint/eslint-plugin"), ["html"]);
    assert.deepEqual(configsThatAskFor("@eslint/markdown"), ["markdown"]);
  });

  it("the README's setup lints one file of each kind", () => {
    const work = workDirectory({
      "eslint.config.mjs": readmeBlock("eslint-files"), "project/a.css": ".order { colr: red; }\n", "project/b.json": '{ "a": 1, "a": 2 }\n', "project/c.html": GOOD_PAGE.replace("BODY", '<img src="a.png">'),
    });
    try {
      assert.deepEqual(lintProject(work.dir), ["css/no-invalid-properties", "json/no-duplicate-keys", "html/require-img-alt"]);
    } finally {
      work.dispose();
    }
  });
});

/** The rules ESLint reports for the project in `directory`, with the config file beside it. */
function lintProject(directory: string): string[] {
  const script = `
import { ESLint } from "eslint";
const results = await new ESLint({ cwd: process.argv.at(-1) + "/project", overrideConfigFile: process.argv.at(-1) + "/eslint.config.mjs", ignore: false }).lintFiles(["."]);
console.log(JSON.stringify(results.flatMap((result) => result.messages.map((message) => message.ruleId))));
`;
  const run = spawnSync(process.execPath, ["--input-type=module", "-e", script, "script", directory], { cwd: ROOT, encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  return JSON.parse(run.stdout);
}

/** The rules in the catalog's section for the entry `entry`. */
function catalogRules(entry: string): string[] {
  return ruleRows(filesCatalog.split(/\n##+ /).find((part) => part.startsWith(`${entry} · `)) ?? "");
}

/** The rules in the first cell of each table row of `text`. */
function ruleRows(text: string): string[] {
  return text.split("\n").filter((line) => /^\| `[^`]+\//.test(line)).map((line) => tableCells(line)[0].replaceAll("`", ""));
}

describe("the catalog of the css, json and html configs", () => {
  it("lists under each entry the rules the configs turn on, and the README counts them", () => {
    for (const [entry, names] of Object.entries(ENTRIES)) assert.deepEqual(catalogRules(entry), [...names], entry);
    const configured = [plugin.configs.css, plugin.configs.json, plugin.configs.html, plugin.configs.markdown].flatMap((config) => Object.keys(rulesOf(config)));
    const configuredNames = [...new Set(configured)];
    const entryNames = [...new Set(Object.values(ENTRIES).flat())];
    assert.deepEqual(configuredNames.toSorted(compareCodeUnits), entryNames.toSorted(compareCodeUnits));
    const counts = readme.split("\n").filter((line) => /^\| (CSS|JSN|HTM|MDN)-\d/.test(line)).map((line) => [tableCells(line)[0], tableCells(line)[2]]);
    assert.deepEqual(counts, Object.entries(ENTRIES).map(([entry, names]) => [entry, String(names.length)]));
  });

  it("places every rule of the four installed plugins exactly once", () => {
    const installed = Object.entries({ css, json, html, markdown }).flatMap(([prefix, peer]) => currentRules(peer).map((name) => `${prefix}/${name}`));
    const leftOut = ruleRows(filesCatalog.slice(filesCatalog.indexOf("\n## Left out")));
    const placed = [...Object.values(ENTRIES).flat(), ...leftOut].filter((name) => !name.startsWith("unicorn/"));
    assert.deepEqual(placed.toSorted(compareCodeUnits), installed.toSorted(compareCodeUnits));
  });
});

/** The rules of `peer` that are not deprecated. */
function currentRules(peer: ESLint.Plugin): string[] {
  return Object.entries(peer.rules ?? {}).filter(([, rule]) => !rule.meta?.deprecated).map(([name]) => name);
}
