/** The codemod `move-types`, run on small projects: what each file holds after it, and that TypeScript accepts the result. */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { describe, it } from "node:test";

import ts from "typescript";

import { compareCodeUnits } from "../src/lib/code-unit-order.ts";
import type { CodemodRun } from "./move-types-codemod.types.ts";
import { readTree, ROOT, workDirectory } from "./support.ts";

/** What a project is set up with, and no codemod changes. */
const SETTINGS = new Set(["package.json", "tsconfig.json"]);
const TSCONFIG = JSON.stringify({ compilerOptions: { strict: true, noEmit: true, target: "es2024", module: "nodenext", allowImportingTsExtensions: true, types: [] } });
const COMMAND = path.join(ROOT, "dist", "cli.mjs");

describe("codemod move-types", () => {
  it("moves a named type with its doc comment, and mends the imports of the module and of the files that use it", () => {
    const files = codemod({
      "order.ts": `import type { Unit } from "./unit.types.ts";\n\n/** One row. */\nexport interface Row { unit: Unit }\n\nexport const first = (rows: Row[]): Row => rows[0];\n`,
      "unit.types.ts": `export type Unit = "a" | "b";\n`,
      "use.ts": `import { first, type Row } from "./order.ts";\n\nexport const row: Row = first([]);\n`,
    });
    assert.match(files["order.types.ts"], /import type \{ Unit \} from "\.\/unit\.types\.ts";\n\n\/\*\* One row\. \*\/\nexport interface Row/);
    assert.equal(files["order.ts"], `import type { Row } from "./order.types.ts";\n\nexport const first = (rows: Row[]): Row => rows[0];\n`);
    assert.match(files["use.ts"], /import \{ first \} from "\.\/order\.ts";\nimport type \{ Row \} from "\.\/order\.types\.ts";/);
  });

  it("leaves the comment a module starts with in the module alone", () => {
    const files = codemod({ "box.ts": `/** Makes boxes. */\nimport type { Id } from "./id.types.ts";\n\n/** A box. */\nexport interface Box { id: Id }\n\nexport const box: Box = { id: 1 };\n`, "id.types.ts": `export type Id = number;\n` });
    assert.match(files["box.ts"], /^\/\*\* Makes boxes\. \*\/\nimport/);
    assert.match(files["box.types.ts"], /^import type \{ Id \} from "\.\/id\.types\.ts";\n\n\/\*\* A box\. \*\//);
  });

  it("leaves a shape written where it is used, unless --inline is given", () => {
    const source = { "report.ts": `export function report(options: { name: string }): { ok: boolean } {\n  return { ok: options.name !== "" };\n}\n` };
    assert.deepEqual(codemod(source), source);
    const files = codemod(source, ["--inline"]);
    assert.match(files["report.ts"], /report\(options: ReportOptions\): ReportResult \{/);
    assert.match(files["report.types.ts"], /export type ReportOptions = \{\s*name: string;?\s*\};/);
    assert.match(files["report.types.ts"], /export type ReportResult = \{\s*ok: boolean;?\s*\};/);
  });

  it("gives a shape that is written twice one name, and a shape that reads a type parameter that parameter", () => {
    const files = codemod({
      "pick.ts": `export const a = JSON.parse("1") as { id: string };\nexport const b = JSON.parse("2") as { id: string };\nexport function pick<Item>(from: { items: Item[] }): Item {\n  return from.items[0];\n}\n`,
    }, ["--inline"]);
    assert.match(files["pick.ts"], /as WithId;\n.* as WithId;/);
    assert.match(files["pick.ts"], /pick<Item>\(from: PickFrom<Item>\): Item/);
    assert.match(files["pick.types.ts"], /export type PickFrom<Item> = /);
    assert.equal(files["pick.types.ts"].match(/type WithId /g)?.length, 1);
  });

  it("gives no shape of a test the name of a type in its module, since both go to one types file", () => {
    const files = codemod({
      "mark.test.ts": `import { marks } from "./mark.ts";\n\nconst mark: { text: string } = { text: String(marks.length) };\nexport const text = mark.text;\n`,
      "mark.ts": `export interface Mark { id: number }\nexport const marks: Mark[] = [];\n`,
    }, ["--inline"]);
    assert.match(files["mark.types.ts"], /export interface Mark \{/);
    assert.match(files["mark.types.ts"], /export type WithText = /);
  });

  it("moves a type out of a function when it reads nothing of the function, and leaves it when it does", () => {
    const files = codemod({
      "inside.ts": `export function free(): number {\n  interface Free { id: number }\n  const free: Free = { id: 1 };\n  return free.id;\n}\n\nexport function bound(value: string): string {\n  type Bound = typeof value;\n  const bound: Bound = value;\n  return bound;\n}\n`,
    });
    assert.match(files["inside.types.ts"], /export interface Free/);
    assert.match(files["inside.ts"], /type Bound = typeof value;/);
    assert.doesNotMatch(files["inside.types.ts"], /Bound/);
  });

  it("keeps a module's types where other files export them again, by name and with a star", () => {
    const files = codemod({
      "box.ts": `export interface Box { id: number }\nexport const box: Box = { id: 1 };\n`,
      "named.ts": `export { box, type Box } from "./box.ts";\n`,
      "star.ts": `export * from "./box.ts";\n`,
      "use.ts": `import type { Box as Named } from "./named.ts";\nimport type { Box as Star } from "./star.ts";\n\nexport const same = (box: Named): Star => box;\n`,
    });
    assert.equal(files["named.ts"], `export { box } from "./box.ts";\nexport type { Box } from "./box.types.ts";\n`);
    assert.equal(files["star.ts"], `export * from "./box.ts";\nexport type * from "./box.types.ts";\n`);
  });

  it("follows a type that is read with import(…)", () => {
    const files = codemod({
      "box.ts": `export interface Box { id: number }\nexport const box: Box = { id: 1 };\n`,
      "read.types.ts": `export type Read = import("./box.ts").Box;\n`,
    });
    assert.equal(files["read.types.ts"], `export type Read = import("./box.types.ts").Box;\n`);
  });

  it("keeps an import that only { name } reads", () => {
    const files = codemod({
      "parts.ts": `export const layer = 1;\n`,
      "all.ts": `import { layer } from "./parts.ts";\n\nexport interface All { layer: typeof layer }\n\nexport const all: All = { layer };\n`,
    });
    assert.match(files["all.ts"], /import \{ layer \} from "\.\/parts\.ts";/);
  });

  it("leaves a default export, and a type that shares its name with a value", () => {
    const source = { "both.ts": `export const Mode = { on: 1 } as const;\nexport type Mode = keyof typeof Mode;\n`, "main.ts": `export default interface Main { id: number }\n` };
    assert.deepEqual(codemod(source), source);
  });

  it("puts a file back where moving its types would cause a type error, and names it", () => {
    const source = {
      "mark.ts": `export interface Mark { id: number }\nexport const mark: Mark = { id: 1 };\n`,
      "mark.types.ts": `export enum Mark { On }\n`,
    };
    const { stdout, files } = run(source, []);
    assert.match(stdout, /would cause a type error:\n {2}mark\.ts\n/);
    assert.deepEqual(files, source);
  });

  it("keeps the types a package offers where its users import them from", () => {
    const manifest = JSON.stringify({ name: "marks", type: "module", exports: { ".": { types: "./dist/index.d.ts", default: "./dist/index.mjs" }, "./*": "./dist/parts/*.mjs" } });
    const files = codemod({
      "package.json": manifest,
      "src/index.ts": `import { size } from "./size.ts";\n\nexport interface Mark { id: number }\ninterface Own { id: number }\nexport const mark: Mark & Own = { id: size };\n`,
      "src/parts/one.ts": `export interface One { id: number }\nexport const one: One = { id: 1 };\n`,
      "src/size.ts": `export interface Size { id: number }\nexport const size = 1;\n`,
    }, []);
    assert.match(files["src/index.ts"], /^export type \{ Mark \} from "\.\/index\.types\.ts";$/m);
    assert.match(files["src/parts/one.ts"], /^export type \{ One \} from "\.\/one\.types\.ts";$/m);
    assert.equal(files["src/size.ts"], "export const size = 1;\n");
  });

  for (const field of ["exports", "main", "module", "types", "typings"]) {
    it(`reads the file a package offers from ${field}, and no other file keeps its types`, () => {
      const files = codemod({
        "package.json": JSON.stringify({ type: "module", [field]: field.startsWith("typ") ? "./dist/one.d.ts" : "./dist/one.mjs" }),
        "src/one.ts": `export interface One { id: number }\nexport const one = 1;\n`,
        "src/two.ts": `export interface Two { id: number }\nexport const two = 2;\n`,
      }, []);
      assert.match(files["src/one.ts"], /export type \{ One \} from "\.\/one\.types\.ts";/);
      assert.equal(files["src/two.ts"], "export const two = 2;\n");
    });
  }

  it("keeps every exported type in a package whose entry is not found", () => {
    const files = codemod({ "package.json": `{ "type": "module", "main": "./bundle.js" }`, "one.ts": `export interface One { id: number }\nexport const one = 1;\n` }, []);
    assert.match(files["one.ts"], /export type \{ One \} from "\.\/one\.types\.ts";/);
  });

  it("leaves a type that another file adds to", () => {
    const source = {
      "mark.ts": `export interface Mark { id: number }\nexport const mark = {} as Mark;\n`,
      "wider.ts": `import type { Mark } from "./mark.ts";\n\ndeclare module "./mark.ts" {\n  interface Mark { text: string }\n}\n\nexport const textOf = (mark: Mark): string => mark.text;\n`,
    };
    assert.deepEqual(codemod(source), source);
  });

  it("changes nothing with --dry-run, and only the paths it is given", () => {
    const source = { "one.ts": `export interface One { id: number }\n`, "two/two.ts": `export interface Two { id: number }\n` };
    assert.deepEqual(codemod(source, ["--dry-run"]), source);
    assert.deepEqual(Object.keys(codemod(source, ["two"])).toSorted(compareCodeUnits), ["one.ts", "two/two.ts", "two/two.types.ts"]);
  });

  it("says how it is used when it is not told which codemod to run", () => {
    const { status, stdout } = spawnSync(process.execPath, [COMMAND, "codemod"], { encoding: "utf8" });
    assert.equal(status, 1);
    assert.match(stdout, /^Usage: npx @hey-proxie\/clean-code-lint codemod move-types/);
  });
});

/**
 * The files of a project after the codemod, which put no file back, and which TypeScript accepts.
 * @param files the project's files before it
 * @param options what follows the codemod's name on the command line
 */
function codemod(files: Record<string, string>, options: string[] = []): Record<string, string> {
  const result = run(files, options);
  assert.doesNotMatch(result.stdout, /type error/);
  assert.deepEqual(result.typeErrors, []);
  return result.files;
}

function run(files: Record<string, string>, options: string[]): CodemodRun {
  const project = workDirectory({ "package.json": '{"type":"module"}', ...files, "tsconfig.json": TSCONFIG });
  try {
    return runIn(project.dir, options);
  } finally {
    project.dispose();
  }
}

function runIn(directory: string, options: string[]): CodemodRun {
  const { status, stdout, stderr } = spawnSync(process.execPath, [COMMAND, "codemod", "move-types", ...options], { cwd: directory, encoding: "utf8" });
  assert.equal(status, 0, stderr);
  const files = Object.entries(readTree(directory)).filter(([name]) => !SETTINGS.has(name));
  return { stdout, files: Object.fromEntries(files), typeErrors: typeErrors(directory) };
}

function typeErrors(directory: string): string[] {
  const { fileNames, options } = ts.parseJsonConfigFileContent(JSON.parse(TSCONFIG), ts.sys, directory);
  return ts.getPreEmitDiagnostics(ts.createProgram(fileNames, options)).map(({ messageText }) => ts.flattenDiagnosticMessageText(messageText, "\n"));
}
