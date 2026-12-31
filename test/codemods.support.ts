/** Runs a codemod with the built command, on a small project written for the test. */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";

import ts from "typescript";

import type { CodemodRun } from "./codemods.types.ts";
import { readTree, ROOT, workDirectory } from "./support.ts";

const TSCONFIG = JSON.stringify({ compilerOptions: { strict: true, noEmit: true, target: "es2024", module: "nodenext", allowImportingTsExtensions: true, types: [] } });
export const COMMAND = path.join(ROOT, "dist", "cli.mjs");

/**
 * The files of a project after the codemod, which put no file back, and which TypeScript accepts.
 * @param files the project's files before it
 * @param options the codemod's name, and what follows it on the command line
 */
export function codemod(files: Record<string, string>, options: string[]): Record<string, string> {
  const result = run(files, options);
  assert.doesNotMatch(result.stdout, /type error/);
  assert.deepEqual(result.typeErrors, []);
  return result.files;
}

export function run(files: Record<string, string>, options: string[]): CodemodRun {
  const project = workDirectory({ ...files, "tsconfig.json": TSCONFIG });
  try {
    return runIn(project.dir, options);
  } finally {
    project.dispose();
  }
}

function runIn(directory: string, options: string[]): CodemodRun {
  const { status, stdout, stderr } = spawnSync(process.execPath, [COMMAND, "codemod", ...options], { cwd: directory, encoding: "utf8" });
  assert.equal(status, 0, stderr);
  const files = Object.entries(readTree(directory)).filter(([name]) => name !== "tsconfig.json");
  return { stdout, files: Object.fromEntries(files), typeErrors: typeErrors(directory) };
}

function typeErrors(directory: string): string[] {
  const { fileNames, options } = ts.parseJsonConfigFileContent(JSON.parse(TSCONFIG), ts.sys, directory);
  return ts.getPreEmitDiagnostics(ts.createProgram(fileNames, options)).map(({ messageText }) => ts.flattenDiagnosticMessageText(messageText, "\n"));
}
