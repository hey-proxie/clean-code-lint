/** The opt-in `tanstack-query` config: the README's setup under each linter, on one sample for each kind of mistake, and its catalog. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

import query from "@tanstack/eslint-plugin-query";

import plugin from "../src/index.ts";
import { compareCodeUnits } from "../src/lib/code-unit-order.ts";
import { tanstackQuery as oxlintQuery } from "../src/oxlint.ts";
import { rulesOf } from "./plugin-support.ts";
import { assertNoParseErrors, onFixtures, readmeBlock, relatedReports, ROOT, runEslintWithConfigFile, runOxlint } from "./support.ts";

const FIXTURES = path.join(ROOT, "test", "fixtures", "tanstack-query");
const catalog = readFileSync(path.join(ROOT, "docs", "catalog-tanstack-query.md"), "utf8");

const EXPECTED = {
  "src/key.ts": ["@tanstack/query/exhaustive-deps"],
  "src/whole-result.ts": ["@tanstack/query/no-rest-destructuring"],
};

/** The rules named in the first cells of the tables in `text`, in order. */
function namedRules(text: string): string[] {
  return Array.from(text.matchAll(/^\| \[?`(@tanstack\/query\/[^`]+)`/gm), (match) => match[1]).toSorted(compareCodeUnits);
}

describe("the tanstack-query config", () => {
  it("ESLint and Oxlint: the README's setup reports the same samples, and nothing in clean.ts", async () => {
    const runs = await Promise.all([
      onFixtures(FIXTURES, runEslintWithConfigFile, { eslintConfig: readmeBlock("eslint-tanstack-query") }),
      onFixtures(FIXTURES, (directory) => runOxlint(directory, [], readmeBlock("oxlint-tanstack-query"))),
    ]);
    for (const reports of runs) {
      assertNoParseErrors(reports);
      assert.deepEqual(relatedReports(reports, /^@tanstack\/query\//), EXPECTED);
    }
  });

  it("turns on exactly the rules its catalog lists, in both linters, and the catalog places every rule of the plugin once", () => {
    const [entries, leftOut] = catalog.split("\n## Left out", 2);
    const names = Object.keys(rulesOf(plugin.configs["tanstack-query"])).toSorted(compareCodeUnits);
    assert.deepEqual(namedRules(entries), names);
    assert.deepEqual(Object.keys(oxlintQuery.rules).map((name) => name.replace("tanstack-query/", "@tanstack/query/")).toSorted(compareCodeUnits), names);
    const installed = Object.keys(query.rules).map((name) => `@tanstack/query/${name}`);
    assert.deepEqual([...names, ...namedRules(leftOut)].toSorted(compareCodeUnits), installed.toSorted(compareCodeUnits));
  });
});
