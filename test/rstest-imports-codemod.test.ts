/** The codemod `rstest-imports`, run on small projects: what a test file holds after it, and which files it leaves for a person. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { codemod, run } from "./codemods.support.ts";

/** As much of rstest's own types as the codemod meets. */
const RSTEST = `export interface TestContext { readonly skip: () => void }
export interface TestOptions { timeout?: number }
type Body = (context: TestContext) => void | Promise<void>;
interface TestCall { (name: string, body?: Body): void; (name: string, options: TestOptions, body?: Body): void }
export interface TestFunction extends TestCall { skip: TestCall; skipIf: (condition: boolean) => TestCall }
export declare const test: TestFunction, it: TestFunction, describe: TestFunction;
type Hook = (body: () => void | Promise<void>) => void;
export declare const beforeAll: Hook, afterAll: Hook, beforeEach: Hook, afterEach: Hook;
`;
const PACKAGES = { "node_modules/@rstest/core/package.json": '{"name":"@rstest/core","type":"module","types":"index.d.ts"}', "node_modules/@rstest/core/index.d.ts": RSTEST };
const LEFT = /needs a person:\n {2}a\.test\.ts/;

describe("codemod rstest-imports", () => {
  it("takes the functions from rstest, under the names rstest has for them", () => {
    const before = `import { after, before, describe, it } from "node:test";\n\nbefore(() => {});\nafter(() => {});\ndescribe("a", () => {\n  it("b", () => {});\n});\n`;
    assert.equal(changed(before), `import { afterAll, beforeAll, describe, it } from "@rstest/core";\n\nbeforeAll(() => {});\nafterAll(() => {});\ndescribe("a", () => {\n  it("b", () => {});\n});\n`);
  });

  it("keeps the name a file gave a function, and renames no other thing of the same name", () => {
    const before = `import check, { before as setUp, after } from "node:test";\n\nsetUp(() => {});\nafter(() => {});\ncheck("a", () => {\n  const after = { before: 1 };\n  void after.before;\n});\n`;
    assert.equal(changed(before), `import { test as check, beforeAll as setUp, afterAll } from "@rstest/core";\n\nsetUp(() => {});\nafterAll(() => {});\ncheck("a", () => {\n  const after = { before: 1 };\n  void after.before;\n});\n`);
  });

  it("writes one import when the file takes something from rstest already", () => {
    const after = changed(`import { test } from "node:test";\nimport { beforeEach } from "@rstest/core";\n\nbeforeEach(() => {});\ntest("a", () => {});\n`);
    assert.equal(after, `import { beforeEach, test } from "@rstest/core";\n\nbeforeEach(() => {});\ntest("a", () => {});\n`);
    const types = changed(`/** What the file is for. */\nimport type { TestContext } from "@rstest/core";\nimport { test } from "node:test";\n\ntest("a", (context: TestContext) => context.skip());\n`);
    assert.equal(types, `/** What the file is for. */\nimport { type TestContext, test } from "@rstest/core";\n\ntest("a", (context: TestContext) => context.skip());\n`);
  });

  it("writes `skip` as a modifier, since rstest would read past the option and run the test", () => {
    const before = `import test from "node:test";\n\nconst reason: string | undefined = "no browser";\nconst isMac: boolean = true;\ntest("a", { skip: reason, timeout: 5 }, () => {});\ntest("b", { skip: isMac }, () => {});\ntest("c", { skip: true }, () => {});\ntest("d", { skip: false }, () => {});\n`;
    const after = changed(before).split("\n").slice(4);
    assert.deepEqual(after, [`test.skipIf(Boolean(reason))("a", { timeout: 5 }, () => {});`, `test.skipIf(isMac)("b", () => {});`, `test.skip("c", () => {});`, `test("d", () => {});`, ""]);
  });

  it("writes `{ skip }` with the value of the name", () => {
    assert.match(changed(`import test from "node:test";\n\nconst skip = "";\ntest("a", { skip }, () => {});\n`), /test\.skipIf\(Boolean\(skip\)\)\("a", \(\) => \{\}\);/);
  });

  it("leaves a file whose `skip`, `todo` or `only` is in options kept in a variable", () => {
    assertLeft(`import test from "node:test";\n\nconst options = { skip: "no browser", timeout: 5 };\ntest("a", options, () => {});\n`);
    assertLeft(`import test from "node:test";\n\nconst options = { todo: true, timeout: 5 };\ntest("a", options, () => {});\n`);
    assertLeft(`import test from "node:test";\n\nconst options = { only: true, timeout: 5 };\ntest("a", options, () => {});\n`);
  });

  it("leaves a file that takes what rstest does not have, or loads the module in another way", () => {
    assertLeft(`import { mock, test } from "node:test";\n\ntest("a", () => void mock);\n`);
    assertLeft(`import * as runner from "node:test";\n\nrunner.test("a", () => {});\n`);
    assertLeft(`import { test } from "node:test";\n\ntest("a", async () => void (await import("node:test")));\n`);
  });

  it("leaves a file that only names the module in a text", () => {
    const files = { ...PACKAGES, "a.test.ts": `export const text = 'import test from "node:test"';\n` };
    assert.deepEqual(codemod(files, ["rstest-imports"]), files);
  });

  it("leaves the files `--except` names, which Node runs itself, and says nothing of them", () => {
    const text = `import test from "node:test";\n\ntest("a", () => {});\n`;
    const { files, stdout } = run({ ...PACKAGES, "a.test.ts": text, "host/b.test.ts": text, "c.test.ts": text }, ["rstest-imports", "--except", "host/**", "--except", "c.test.ts"]);
    assert.deepEqual([files["host/b.test.ts"], files["c.test.ts"]], [text, text]);
    assert.match(files["a.test.ts"], /@rstest\/core/);
    assert.doesNotMatch(stdout, /needs a person/);
  });
});

/** What `text` is after the codemod, when it is a test file that can be changed. */
function changed(text: string): string {
  const result = run({ ...PACKAGES, "a.test.ts": text }, ["rstest-imports"]);
  assert.doesNotMatch(result.stdout, LEFT);
  assert.deepEqual(result.typeErrors, []);
  return result.files["a.test.ts"];
}

function assertLeft(text: string): void {
  const { files, stdout } = run({ ...PACKAGES, "a.test.ts": text }, ["rstest-imports"]);
  assert.equal(files["a.test.ts"], text);
  assert.match(stdout, LEFT);
}
