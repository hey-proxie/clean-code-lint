/** The codemod `array-sorting`, run on small projects: what each file holds after it, and that TypeScript accepts the result. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { codemod } from "./codemods.support.ts";

const WITH_COMPARE = ["array-sorting", "--compare", "lib/compare-code-units.ts"];

describe("codemod array-sorting", () => {
  it("turns sort of a new array into toSorted, and leaves an array something else can see", () => {
    const text = `const byId = (a: number, b: number): number => a - b;\nexport const copy = (list: number[]): number[] => [...list].sort(byId);\nexport const some = (list: number[]): number[] => list.filter(Boolean).sort(byId);\nexport const same = (list: number[]): number[] => list.sort(byId);\n`;
    const files = codemod({ "a.ts": text }, ["array-sorting"]);
    assert.equal(files["a.ts"], text.replace("[...list].sort", "[...list].toSorted").replace("(Boolean).sort", "(Boolean).toSorted"));
  });

  it("names the order texts are sorted in, and writes the compare function when it is not there", () => {
    const files = codemod({ "src/a.ts": `import { list } from "./b.ts";\n\nexport const names = list.toSorted();\n`, "src/b.ts": `export const list = ["b", "a"];\n` }, WITH_COMPARE);
    assert.equal(files["src/a.ts"], `import { compareCodeUnits } from "../lib/compare-code-units.ts";\nimport { list } from "./b.ts";\n\nexport const names = list.toSorted(compareCodeUnits);\n`);
    assert.match(files["lib/compare-code-units.ts"], /export function compareCodeUnits\(left: string, right: string\): number/);
  });

  it("gives texts the order they had, capitals and accents included", async () => {
    const files = codemod({ "a.ts": `export const names = ["é", "b", "B", "a", "10", "9", "b"].toSorted();\n` }, WITH_COMPARE);
    const source = files["lib/compare-code-units.ts"].replace("(left: string, right: string): number", "(left, right)");
    const { compareCodeUnits } = await import(`data:text/javascript,${encodeURIComponent(source)}`);
    const names = ["é", "b", "B", "a", "10", "9", "b"];
    assert.deepEqual(names.toSorted(compareCodeUnits), ["10", "9", "B", "a", "b", "b", "é"]);
  });

  it("leaves numbers that are sorted as texts, and writes no compare function nobody uses", () => {
    const files = { "a.ts": `export const sizes = [10, 9].toSorted();\n` };
    assert.deepEqual(codemod(files, WITH_COMPARE), files);
  });

  it("uses the compare function a project has", () => {
    const own = `export const compareCodeUnits = (a: string, b: string): number => (a < b ? -1 : Number(a > b));\n`;
    const files = codemod({ "lib/compare-code-units.ts": own, "a.ts": `export const names = ["b", "a"].toSorted();\n` }, WITH_COMPARE);
    assert.equal(files["lib/compare-code-units.ts"], own);
    assert.match(files["a.ts"], /toSorted\(compareCodeUnits\)/);
  });
});
