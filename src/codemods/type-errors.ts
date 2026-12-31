/** Takes back a change that causes a type error, in the files it touches or in those that import them. */
import path from "node:path";

import type { ProjectChange } from "./index.types.ts";
import type { Project } from "./project.ts";

/** "Not under rootDir" and "not listed": what TypeScript says of a file outside the `tsconfig.json`, such as a new types file beside a test. */
const NOT_ABOUT_TYPES: ReadonlySet<number> = new Set([6059, 6307]);

/**
 * The files of `project` that name the module `file` in some import, and `file` itself.
 * @param project where to look
 * @param file the path of the module
 */
export function filesThatName(project: Project, file: string): string[] {
  const module = path.basename(file).replace(/\.[cm]?tsx?$/, "");
  const name = new RegExp(String.raw`["'][^"'\n]*\b${module.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`)}(?:\.[cm]?[jt]sx?)?["']`);
  return project.files().filter((each) => each === file || name.test(project.text(each) ?? ""));
}

/**
 * What `change` gives, or `null` when it caused a type error and was taken back.
 * @param project the project it changes
 * @param files the files it can change or break
 * @param change makes the change
 */
export function withoutNewErrors(project: Project, files: readonly string[], change: ProjectChange): number | null {
  const affected = [...new Set(files)];
  const before = affected.map((file) => ({ file, text: project.text(file) }));
  const errors = countTypeErrors(project, affected);
  const result = change();
  if (countTypeErrors(project, affected) <= errors) return result;
  for (const { file, text } of before) project.restore(file, text);
  return null;
}

function countTypeErrors(project: Project, files: readonly string[]): number {
  const count = (file: string): number => {
    const diagnostics = [...project.service.getSyntacticDiagnostics(file), ...project.service.getSemanticDiagnostics(file)];
    return diagnostics.filter(({ code }) => !NOT_ABOUT_TYPES.has(code)).length;
  };
  return files.filter((file) => project.text(file) !== undefined).reduce((sum, file) => sum + count(file), 0);
}
