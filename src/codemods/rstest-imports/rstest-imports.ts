/** `rstest-imports`: takes a test file's functions from `@rstest/core` in place of `node:test`, for a project whose tests rstest runs. */
import path from "node:path";

import type { CodemodRequest, CodemodResult } from "../codemod-command.types.ts";
import type { Project } from "../project.ts";
import { edited } from "../text-edits.ts";
import { withoutNewErrors } from "../type-errors.ts";
import { importEdits, runnerImport, usesNodeRunner } from "./runner-names.ts";
import { hasLostOption, skipEdits } from "./test-options.ts";

/**
 * Changes each of `files` that takes its tests from `node:test`, and leaves a file as it was where a person has to decide.
 * @param project the project they are in
 * @param files the paths of the files
 * @param request what the command line asks for
 */
export function rstestImports(project: Project, files: readonly string[], request: CodemodRequest): CodemodResult {
  const wanted = files.filter((file) => !isExcepted(project, file, request.except) && project.text(file)?.includes("node:test") && usesNodeRunner(project.parsed(file).source));
  const undone = wanted.filter((file) => !changeRunner(project, file));
  return { count: wanted.length - undone.length, undone };
}

function isExcepted(project: Project, file: string, patterns: readonly string[]): boolean {
  return patterns.some((pattern) => path.matchesGlob(path.relative(project.root, file), pattern));
}

/** Changes `file` of `project`, and says whether it could. */
function changeRunner(project: Project, file: string): boolean {
  const text = project.text(file);
  const isChanged = withoutNewErrors(project, [file], () => writeRunner(project, file)) === 1;
  if (!isChanged || !hasLostOption(project.parsed(file))) return isChanged;
  project.restore(file, text);
  return false;
}

function writeRunner(project: Project, file: string): number {
  const parsed = project.parsed(file);
  const runner = runnerImport(parsed.source);
  if (!runner) return 0;
  project.write(file, edited(parsed.source.text, [...importEdits(parsed, runner), ...skipEdits(parsed, runner)]));
  return 1;
}
