import assert from "node:assert/strict";
import { chmodSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, it } from "node:test";

import { Linter } from "eslint";

import { runRuleTests } from "../../testing/run-rule-tests.ts";
import rule from "./max-files-per-directory.ts";
import type { Check } from "./max-files-per-directory.types.ts";

const root = mkdtempSync(path.join(tmpdir(), "max-files-"));
after(() => rmSync(root, { recursive: true, force: true }));

const code = "export const answer = 42;";
const numbered = (count: number) => Array.from({ length: count }, (_, index) => `f${String(index).padStart(2, "0")}.ts`);

/** The path of the first of `files`, once they are all written in the directory `name`. */
function firstOf(name: string, files: string[]): string {
  mkdirSync(path.join(root, name));
  for (const file of files) writeFileSync(path.join(root, name, file), code);
  return path.join(root, name, files[0]);
}

const crowded = firstOf("crowded", numbered(21));
const reported = (count: number, max: number) => [new RegExp(String.raw`holds ${count} code files, more than ${max}\.`)];

runRuleTests("max-files-per-directory", rule, {
  valid: [
    { name: "20 code files", code, filename: firstOf("full", numbered(20)) },
    { name: "every file of a crowded directory but its first, so it is reported once", code, filename: path.join(root, "crowded", "f01.ts") },
    { name: "tests, what they share, fixtures, stories, types files, declarations, configuration and other files do not count", code, filename: firstOf("beside", [...numbered(20), "f00.test.ts", "f00.spec.js", "f00.test.support.ts", "f00.spec.support.ts", "f00-fixture.ts", "f00.stories.tsx", "f00.d.ts", "f00.types.ts", "index.types.ts", "rslib.config.ts", "f00.css", "README.md"]) },
    { name: "a higher `max`", code, filename: crowded, options: [{ max: 21 }] },
    { name: "a directory that `ignore` matches", code, filename: crowded, options: [{ ignore: ["crowded$"] }], eslintOnlyBecause: "Oxlint's RuleTester runs a case from its file's own directory, so the path is `.`; the acceptance file checks `ignore` under Oxlint itself" },
    { name: "a file that is not on the disk", code, filename: path.join(root, "nowhere", "f00.ts") },
  ],
  invalid: [
    { name: "21 code files", code, filename: crowded, output: null, errors: reported(21, 20) },
    { name: "a lower `max`", code, filename: firstOf("few", numbered(3)), options: [{ max: 2 }], output: null, errors: reported(3, 2) },
    { name: "every kind of code file counts", code, filename: firstOf("mixed", ["a.ts", "b.tsx", "c.mjs", "d.cts", "e.jsx"]), options: [{ max: 4 }], output: null, errors: reported(5, 4) },
    { name: "a directory that `ignore` does not match", code, filename: crowded, options: [{ ignore: ["^full$"] }], output: null, errors: reported(21, 20) },
  ],
});

/** Runs `check` while nobody can list `directory`. */
function whileUnreadable(directory: string, check: Check): void {
  try {
    chmodSync(directory, 0o100);
    check();
  } finally {
    chmodSync(directory, 0o700);
  }
}

it("max-files-per-directory: a directory that cannot be read is an error, not an empty one", { skip: process.getuid?.() === 0 && "root reads every directory" }, () => {
  const filename = firstOf("unreadable", numbered(21));
  const config = [{ files: ["**/*.ts"], plugins: { files: { rules: { max: rule } } }, rules: { "files/max": "error" as const } }];
  whileUnreadable(path.join(root, "unreadable"), () => {
    assert.throws(() => new Linter({ cwd: root }).verify(code, config, filename), /EACCES/);
  });
});

it("max-files-per-directory: a script that a processor takes out of another file is not a file of its own", () => {
  const filename = firstOf("pages", ["page.astro", ...numbered(21)]);
  const scripts = { preprocess: (text: string) => [{ text, filename: "1_1.ts" }], postprocess: (messages: Linter.LintMessage[][]) => messages.flat() };
  const plugins = { files: { rules: { max: rule }, processors: { scripts } } };
  const config = [{ files: ["**/*.astro"], plugins, processor: "files/scripts" }, { files: ["**/*.ts"], plugins, rules: { "files/max": "error" as const } }];
  assert.deepEqual(new Linter({ cwd: root }).verify(code, config, { filename, filterCodeBlock: () => true }), []);
});
