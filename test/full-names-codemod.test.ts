/** The codemod `full-names`, run on small projects: what each file holds after it, and that TypeScript accepts the result. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { codemod } from "./codemods.support.ts";

describe("codemod full-names", () => {
  it("writes a name in full everywhere the file uses it", () => {
    assert.equal(fullNames(`export function first(args: string[]): string {\n  return args[0] + args.length;\n}\n`), `export function first(arguments_: string[]): string {\n  return arguments_[0] + arguments_.length;\n}\n`);
  });

  it("picks between two meanings by the type of the value", () => {
    const text = fullNames(`class HttpResponse { ok = true }\nexport const join = (dir: string): string => dir + "/";\nexport const isOk = (res: HttpResponse): boolean => res.ok;\n`);
    assert.match(text, /\(directory: string\): string => directory \+/);
    assert.match(text, /\(response: HttpResponse\): boolean => response\.ok/);
  });

  it("calls what a catch gives an error", () => {
    const text = fullNames(`export async function read(work: Promise<string>): Promise<string> {\n  const text = await work.catch((e) => String(e));\n  try {\n    return JSON.parse(text);\n  } catch (e) {\n    return String(e);\n  }\n}\n`);
    assert.match(text, /\.catch\(\(error\) => String\(error\)\)/);
    assert.match(text, /catch \(error\) \{\n {4}return String\(error\);/);
  });

  it("leaves a name whose type does not say what it means", () => {
    const source = `export const turn = (dir: "left" | "right"): string => dir;\nexport const sizes = (list: string[]): number[] => list.map((e) => e.length);\n`;
    assert.equal(fullNames(source), source);
  });

  it("keeps the names of properties, where { name } stands for both", () => {
    const text = fullNames(`export const make = (dir: string): { dir: string } => ({ dir });\nexport const read = ({ env = "a" }: { env?: string }): string => env;\n`);
    assert.match(text, /\(directory: string\): \{ dir: string \} => \(\{ dir: directory \}\)/);
    assert.match(text, /\(\{ env: environment = "a" \}: \{ env\?: string \}\): string => environment/);
  });

  it("leaves a name when the full one is taken in the file", () => {
    const source = `const directory = "a";\nexport const join = (dir: string): string => directory + dir;\n`;
    assert.equal(fullNames(source), source);
  });

  it("leaves a name that other files use", () => {
    const files = { "a.ts": `export const outDir = "a";\n`, "b.ts": `import { outDir } from "./a.ts";\n\nexport const text = outDir;\n` };
    assert.deepEqual(codemod(files, ["full-names"]), files);
  });
});

function fullNames(text: string): string {
  return codemod({ "a.ts": text }, ["full-names"])["a.ts"];
}
