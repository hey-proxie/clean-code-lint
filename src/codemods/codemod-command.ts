/** The command `clean-code-lint codemod <name>`: reads what is asked for, runs the codemod and says what it did. */
import path from "node:path";
import { parseArgs } from "node:util";

import type { CodemodReport, CodemodRequest } from "./codemod-command.types.ts";
import { moveTypes } from "./move-types/move-types.ts";
import { Project } from "./move-types/project.ts";

export const USAGE = `Usage: npx @hey-proxie/clean-code-lint codemod move-types [paths…] [options]

  move-types   Moves the types that ts-types-in-types-file reports to types files, and mends the imports.

Options:
  --inline            Also names the shapes written in signatures and assertions, and moves them.
  --project <file>    The tsconfig.json of the project. Default: tsconfig.json
  --dry-run           Says what would change, and changes nothing.
  --help              Shows this text.

Commit your work first, and run "eslint --fix" and your tests after.`;

/**
 * What `words` ask for, or `undefined` when they ask for help or for no codemod there is.
 * @param words what follows the program's name on the command line
 */
export function codemodRequest(words: string[]): CodemodRequest | undefined {
  const { positionals, values } = parseArgs({
    args: words,
    allowPositionals: true,
    options: { inline: { type: "boolean" }, project: { type: "string" }, "dry-run": { type: "boolean" }, help: { type: "boolean" } },
  });
  const [command, name, ...paths] = positionals;
  if (command !== "codemod" || name !== "move-types" || values.help) return undefined;
  return { name, paths, project: values.project ?? "tsconfig.json", nameInlineTypes: values.inline ?? false, isDryRun: values["dry-run"] ?? false };
}

export function runCodemod(request: CodemodRequest): CodemodReport {
  const project = new Project(request.project);
  const wanted = request.paths.map((each) => path.resolve(each));
  const files = project.files().filter((file) => isInProject(project.root, file) && isWanted(file, wanted));
  const result = moveTypes(project, files, { nameInlineTypes: request.nameInlineTypes });
  const changed = project.changed();
  if (!request.isDryRun) project.save();
  return { ...result, root: project.root, isDryRun: request.isDryRun, changed };
}

function isInProject(root: string, file: string): boolean {
  return !file.includes("/node_modules/") && !/\.d\.[cm]?ts$/.test(file) && isInside(root, file);
}

function isWanted(file: string, wanted: readonly string[]): boolean {
  return wanted.length === 0 || wanted.some((each) => isInside(each, file));
}

function isInside(directory: string, file: string): boolean {
  const relative = path.relative(directory, file);
  return !relative.startsWith("..") && !path.isAbsolute(relative);
}

/**
 * What `report` says to the person who ran the codemod.
 * @param report what the codemod did
 */
export function reportText(report: CodemodReport): string {
  const { moved, undone, changed, root } = report;
  const [move, change] = report.isDryRun ? ["Would move", "would change"] : ["Moved", "changed"];
  const summary = `${move} ${moved} types. ${changed.length} files ${change}.`;
  if (undone.length === 0) return summary;
  const names = undone.map((file) => `  ${path.relative(root, file)}`);
  return [summary, "Left as they were, since moving their types would cause a type error:", ...names].join("\n");
}
