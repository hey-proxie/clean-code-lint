/**
 * The ADRs: `docs/adr/` holds them numbered by date, and every ADR the repository cites or links is one of them.
 */
import assert from "node:assert/strict";
import { existsSync, readdirSync,readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

import { compareCodeUnits } from "../src/lib/code-unit-order.ts";
import { ROOT } from "./support.ts";

const ADR_DIR = path.join(ROOT, "docs", "adr");

/** Every file outside `docs/adr/` that may cite an ADR: the sources, the docs and the two top-level guides. */
function citingFiles(): string[] {
  const sourcesAndDocumentation = [
    ...readdirSync(path.join(ROOT, "src"), { recursive: true, withFileTypes: true }),
    ...readdirSync(path.join(ROOT, "docs"), { recursive: true, withFileTypes: true }).filter((entry) => !entry.parentPath.startsWith(ADR_DIR)),
  ].filter((entry) => entry.isFile() && /\.(ts|md)$/.test(entry.name)).map((entry) => path.join(entry.parentPath, entry.name));
  return [...sourcesAndDocumentation, path.join(ROOT, "README.md"), path.join(ROOT, "CONTRIBUTING.md")];
}

describe("the ADRs", () => {
  const adrFiles = readdirSync(ADR_DIR).toSorted(compareCodeUnits);
  const texts = citingFiles().map((path) => ({ path, text: readFileSync(path, "utf8") }));
  const cited = (pattern: RegExp) => texts.filter(({ text }) => pattern.test(text)).map(({ path }) => path.slice(ROOT.length));

  it("docs/adr/ holds ADRs 0001 to 0008, numbered by date", () => {
    assert.deepEqual(adrFiles, [
      "0001-own-plugin-replaces-george2f.md",
      "0002-eslint-and-oxlint-shared-rule-api.md",
      "0003-ai-config-separate-from-book-rules.md",
      "0004-language-configs-with-extended-companions.md",
      "0005-scoped-name-and-reasons-in-our-own-words.md",
      "0006-unicorn-rules-by-principle-and-language.md",
      "0007-one-recommended-preset.md",
      "0008-codemods-for-changes-a-fix-cannot-make.md",
    ]);
  });

  it("every ADR cited in the repository is a file in docs/adr/, and no citation names another ticket's numbering", () => {
    const numbers = new Set(adrFiles.map((name) => name.slice(0, 4)));
    for (const { path: document, text } of texts) {
      for (const [, number] of text.matchAll(/ADR (\d{4})/g)) assert.ok(numbers.has(number), `${document} cites ADR ${number}`);
      assert.doesNotMatch(text, /ADR \d{4} of A11-/, document);
    }
  });

  it("the ai config cites ADR 0003, and the language configs ADR 0004", () => {
    assert.deepEqual(cited(/ADR 0001/), []);
    for (const file of ["docs/catalog-ai.md", "CONTRIBUTING.md", "src/opt-in-rules.ts", "src/index.ts", "src/lib/define-rule.types.ts"]) assert.ok(cited(/ADR 0003/).includes(file), file);
    for (const file of ["docs/catalog-typescript.md", "docs/catalog-node.md", "docs/catalog-react.md", "docs/catalog-jsdoc.md"]) assert.ok(cited(/ADR 0004/).includes(file), file);
  });

  it("every link to an ADR resolves", () => {
    for (const { path: document, text } of texts) {
      for (const [, target] of text.matchAll(/\]\(((?:\.\.\/)*(?:docs\/)?adr\/[^)]+)\)/g)) {
        assert.ok(existsSync(path.join(document, "..", target)), `${document} links ${target}`);
      }
    }
  });
});
