/**
 * The published package: nothing published carries the organisation's branding, the toolchain is a dev dependency only, the
 * plugins the extended configs load are optional peer dependencies, and the package ships its build, its rule docs, the README
 * and the LICENSE.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readdirSync,readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

import { PACKAGE_NAME } from "../src/lib/define-rule.ts";
import type { PackResult } from "./package.types.ts";
import { documentPath, readme, rules } from "./plugin-support.ts";
import { ROOT } from "./support.ts";

const packageJson = JSON.parse(readFileSync(path.join(ROOT, "package.json"), "utf8"));

describe("the published package", () => {
  it("has the scoped name @hey-proxie/clean-code-lint, and the toolchain is a dev dependency only", () => {
    assert.equal(packageJson.name, PACKAGE_NAME);
    assert.equal(packageJson.name, "@hey-proxie/clean-code-lint");
    assert.deepEqual(packageJson.publishConfig, { access: "public" });
    assert.ok(packageJson.devDependencies["@a11ign/toolchain"]);
    assert.equal(packageJson.dependencies?.["@a11ign/toolchain"], undefined);
    assert.equal(packageJson.peerDependencies?.["@a11ign/toolchain"], undefined);
  });

  it("links its repository, homepage and bug tracker to hey-proxie/clean-code-lint", () => {
    const repository = "https://github.com/hey-proxie/clean-code-lint";
    assert.deepEqual(packageJson.repository, { type: "git", url: `git+${repository}.git` });
    assert.equal(packageJson.homepage, `${repository}#readme`);
    assert.equal(packageJson.bugs, `${repository}/issues`);
  });

  it("lists eslint-plugin-n as an optional peer dependency, and tests with it as a dev dependency", () => {
    assertOptionalPeerDependency("eslint-plugin-n");
  });

  it("brings eslint-plugin-unicorn itself, since recommended needs it, and asks for the ESLint version it needs", () => {
    assert.ok(packageJson.dependencies?.["eslint-plugin-unicorn"], "eslint-plugin-unicorn is not a dependency");
    assert.equal(packageJson.peerDependencies["eslint-plugin-unicorn"], undefined);
    assert.equal(packageJson.peerDependencies.eslint, ">=10.4.0");
  });

  it("brings the small plugins recommended needs", () => {
    for (const name of ["eslint-plugin-simple-import-sort", "eslint-plugin-import-x", "@eslint-community/eslint-plugin-eslint-comments"]) {
      assert.ok(packageJson.dependencies?.[name], `${name} is not a dependency`);
    }
  });

  it("has the command clean-code-lint, and lists typescript, which only the command needs, as an optional peer dependency", () => {
    assert.deepEqual(packageJson.bin, { "clean-code-lint": "./dist/cli.mjs" });
    assertOptionalPeerDependency("typescript");
  });

  it("lists eslint-plugin-package-json as an optional peer dependency, and tests with it as a dev dependency", () => {
    assertOptionalPeerDependency("eslint-plugin-package-json");
  });

  it("lists eslint-plugin-jsdoc as an optional peer dependency, and tests with it as a dev dependency", () => {
    assertOptionalPeerDependency("eslint-plugin-jsdoc");
  });

  it("lists eslint-plugin-promise as an optional peer dependency, tests with it as a dev dependency, and keeps typescript-eslint optional", () => {
    assert.equal(packageJson.peerDependencies["eslint-plugin-promise"], ">=7.2.0", "7.2.0 is the first version with prefer-catch");
    assert.deepEqual(packageJson.peerDependenciesMeta["eslint-plugin-promise"], { optional: true });
    assert.ok(packageJson.devDependencies["eslint-plugin-promise"], "eslint-plugin-promise is not a dev dependency");
    assert.equal(packageJson.dependencies?.["eslint-plugin-promise"], undefined);
    assert.deepEqual(packageJson.peerDependenciesMeta["typescript-eslint"], { optional: true });
  });

  it("lists eslint-plugin-react-hooks, eslint-plugin-react and eslint-plugin-react-refresh as optional peer dependencies, and tests with them as dev dependencies", () => {
    for (const name of ["eslint-plugin-react-hooks", "eslint-plugin-react", "eslint-plugin-react-refresh"]) assertOptionalPeerDependency(name);
    assert.equal(packageJson.peerDependencies["eslint-plugin-react-hooks"], ">=6.0.0", "version 6 or later, as the catalog asks");
  });

  it("its README, rule docs and rule URLs carry no organisation branding", () => {
    const documentFiles = readdirSync(path.join(ROOT, "docs", "rules"), { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile());
    const documentation = documentFiles.map((entry) => readFileSync(path.join(entry.parentPath, entry.name), "utf8"));
    assert.ok(documentFiles.some((entry) => entry.parentPath.endsWith("ai")), "the ai rule docs are read too");
    assert.ok(documentFiles.some((entry) => entry.parentPath.endsWith("typescript")), "the typescript rule docs are read too");
    assert.ok(documentFiles.some((entry) => entry.parentPath.endsWith("node")), "the node rule docs are read too");
    assert.ok(documentFiles.some((entry) => entry.parentPath.endsWith("react")), "the react rule docs are read too");
    for (const text of [readme, ...documentation, ...Object.values(rules).map((rule) => rule.meta.docs.url)]) assert.doesNotMatch(text, /a11ign/i);
  });

  it("ships the build, every rule's doc page, the README and the LICENSE, and no source or tests", () => {
    const packed = spawnSync("npm", ["pack", "--dry-run", "--ignore-scripts", "--json"], { cwd: ROOT, encoding: "utf8" });
    assert.equal(packed.status, 0, packed.stderr);
    const files = new Set((JSON.parse(packed.stdout) as Array<PackResult>)[0].files.map((file) => file.path));
    const expected = ["README.md", "LICENSE", "package.json", "dist/index.mjs", "dist/plugin.mjs", "dist/oxlint.mjs", "dist/cli.mjs", "dist/index.d.ts"];
    for (const path of [...expected, ...Object.keys(rules).map(documentPath)]) assert.ok(files.has(path), `${path} is not in the package`);
    for (const path of files) assert.match(path, /^(dist\/|docs\/rules\/|README\.md$|LICENSE$|package\.json$)/);
  });
});

/** `name` is an optional peer dependency, and a dev dependency the tests run with, and not a dependency. */
function assertOptionalPeerDependency(name: string): void {
  assert.ok(packageJson.peerDependencies[name], `${name} is not a peer dependency`);
  assert.deepEqual(packageJson.peerDependenciesMeta[name], { optional: true });
  assert.ok(packageJson.devDependencies[name], `${name} is not a dev dependency`);
  assert.equal(packageJson.dependencies?.[name], undefined);
}
