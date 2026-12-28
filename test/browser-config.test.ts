/**
 * The opt-in `browser` config: the README's setup blocks, as written, under ESLint and under Oxlint, report one case for each
 * entry of `docs/catalog-browser.md` in `test/fixtures/browser/`, and nothing in `clean.ts`; and the catalog and the README list
 * exactly the rules both linters turn on.
 */
import assert from "node:assert/strict";
import path from "node:path";
import { describe, it } from "node:test";

import plugin from "../src/index.ts";
import { compareCodeUnits } from "../src/lib/code-unit-order.ts";
import { browser as oxlintBrowser } from "../src/oxlint.ts";
import { BROWSER_RULES, OXLINT_NATIVE_BROWSER_DEFAULTS } from "../src/unicorn-rules.ts";
import { browserCatalog, nativeUnicornDefaults, readme, rulesOf, tableCells } from "./plugin-support.ts";
import { assertNoParseErrors, onFixtures, readmeBlock, relatedReports, ROOT, runEslintWithConfigFile, runOxlint } from "./support.ts";

const FIXTURES = path.join(ROOT, "test", "fixtures", "browser");
const NAMES: string[] = Object.values(BROWSER_RULES).flat();
/** The rules of the `browser` config under either linter. The other rules of the plugin are in `recommended`. */
const BROWSER_RELATED = new RegExp(`^unicorn(-js)?/(${NAMES.join("|")})$`);

/** The rule each fixture file breaks, one file for each entry, under `prefix`, the name a linter gives the plugin. `clean.ts` breaks none. */
function expectedAs(prefix: string): Record<string, string[]> {
  return {
    "src/listeners.ts": [`${prefix}/no-invalid-remove-event-listener`],
    "src/untrusted.ts": [`${prefix}/no-unsafe-dom-html`],
    "src/values.ts": [`${prefix}/no-invalid-boolean-attribute-value`],
    "src/words.ts": [`${prefix}/prefer-dom-node-append`],
    "src/work.ts": [`${prefix}/require-passive-events`],
  };
}

/** The rules in the table of the catalog's entry `entry`. */
function catalogRules(entry: string): string[] {
  const section = browserCatalog.split("\n### ").find((part) => part.startsWith(`${entry} · `)) ?? "";
  return section.split("\n").filter((line) => line.startsWith("| `unicorn/")).map((line) => tableCells(line)[0].replaceAll("`", "").slice("unicorn/".length));
}

/** The number of rules the README gives the entry `entry`. */
function readmeCount(entry: string): string {
  return tableCells(readme.split("\n").find((line) => line.startsWith(`| ${entry} |`)) ?? "")[2];
}

describe("the browser config", () => {
  it("ESLint: the README's setup reports the case of each entry, as errors, and nothing in clean.ts", async () => {
    const reports = await onFixtures(FIXTURES, runEslintWithConfigFile, { eslintConfig: readmeBlock("eslint-browser") });
    assertNoParseErrors(reports);
    assert.deepEqual(relatedReports(reports, BROWSER_RELATED), expectedAs("unicorn"));
    assert.deepEqual(reports.flatMap((report) => report.warnings), []);
    assert.ok(reports.some((report) => report.file === "src/clean.ts"), "ESLint did not lint clean.ts, so it could not fail");
  });

  it("Oxlint: the README's setup reports the same rules as ESLint, in the same files", async () => {
    const reports = await onFixtures(FIXTURES, (directory) => runOxlint(directory, [], readmeBlock("oxlint-browser")));
    assertNoParseErrors(reports);
    assert.deepEqual(relatedReports(reports, BROWSER_RELATED), expectedAs("unicorn-js"));
  });

  it("ESLint: a project on recommended alone gets none of its rules", async () => {
    const reports = await onFixtures(FIXTURES, runEslintWithConfigFile, { eslintConfig: readmeBlock("eslint") });
    assert.deepEqual(relatedReports(reports, BROWSER_RELATED), {});
  });

  it("both linters turn on the same rules, and none that recommended has", () => {
    const eslint = rulesOf(plugin.configs.browser);
    assert.deepEqual(eslint, Object.fromEntries(NAMES.map((name) => [`unicorn/${name}`, "error"])));
    assert.deepEqual(Object.keys(oxlintBrowser.rules).filter((name) => name.startsWith("unicorn-js/")), NAMES.map((name) => `unicorn-js/${name}`));
    const others = rulesOf(plugin.configs["recommended-type-checked"]);
    assert.deepEqual(Object.keys(eslint).filter((name) => Object.hasOwn(others, name)), []);
  });

  it("Oxlint: turns off exactly the native copies that are on by default, so nothing is reported twice", () => {
    const expected = nativeUnicornDefaults().filter((name) => NAMES.includes(name)).toSorted(compareCodeUnits);
    assert.deepEqual([...OXLINT_NATIVE_BROWSER_DEFAULTS].toSorted(compareCodeUnits), expected);
    const off = Object.entries(oxlintBrowser.rules).filter(([, setting]) => setting === "off").map(([name]) => name);
    assert.deepEqual(off.toSorted(compareCodeUnits), expected.map((name) => `unicorn/${name}`));
  });

  it("the catalog lists the rules of each entry, and the README counts them", () => {
    for (const [entry, names] of Object.entries(BROWSER_RULES)) {
      assert.deepEqual(catalogRules(entry), [...names], entry);
      assert.equal(readmeCount(entry), String(names.length), entry);
    }
    assert.match(readme, new RegExp(`\`browser\` config, with ${NAMES.length} rules`));
  });
});
