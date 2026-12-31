/** The command `clean-code-lint codemod <name>`: reads what is asked for, runs the codemod and says what it did. */
import path from "node:path";
import { parseArgs } from "node:util";

import { arraySorting } from "./array-sorting/array-sorting.ts";
import type { Codemod, CodemodReport, CodemodRequest } from "./codemod-command.types.ts";
import { documentComments } from "./document-comments/document-comments.ts";
import { fullNames } from "./full-names/full-names.ts";
import { moveTypes } from "./move-types/move-types.ts";
import { Project } from "./project.ts";
import { rstestImports } from "./rstest-imports/rstest-imports.ts";

/** The codemods there are, by the name they are asked for. */
const CODEMODS: ReadonlyMap<string, Codemod> = new Map<string, Codemod>([["move-types", moveTypes], ["full-names", fullNames], ["array-sorting", arraySorting], ["document-comments", documentComments], ["rstest-imports", rstestImports]]);

export const USAGE = `Usage: npx @hey-proxie/clean-code-lint codemod <name> [paths…] [options]

  move-types      Moves the types that ts-types-in-types-file reports to types files, and mends the imports.
  full-names      Writes the names that unicorn/name-replacements reports in full, where the type says which name is right.
  array-sorting   Turns sort() of a new array into toSorted(), and with --compare names the order texts are sorted in.
  document-comments
                  Turns comments above a declaration, and at the top of a file, into doc comments.
  rstest-imports  Takes test functions from @rstest/core in place of node:test, for tests that rstest runs.

Options:
  --inline            For move-types: also names the shapes written in signatures and assertions, and moves them.
  --compare <file>    For array-sorting: the file that exports compareCodeUnits. It is written when it is not there.
  --except <glob>     For rstest-imports: files to leave alone, such as those Node runs itself. Can be given more than once.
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
    options: { inline: { type: "boolean" }, compare: { type: "string" }, except: { type: "string", multiple: true }, project: { type: "string" }, "dry-run": { type: "boolean" }, help: { type: "boolean" } },
  });
  const [command, name, ...paths] = positionals;
  if (command !== "codemod" || !CODEMODS.has(name) || values.help) return undefined;
  return { name, paths, project: values.project ?? "tsconfig.json", nameInlineTypes: values.inline ?? false, compareFile: values.compare, except: values.except ?? [], isDryRun: values["dry-run"] ?? false };
}

export function runCodemod(request: CodemodRequest): CodemodReport {
  const project = new Project(request.project);
  const wanted = request.paths.map((each) => path.resolve(each));
  const files = project.files().filter((file) => isInProject(project.root, file) && isWanted(file, wanted));
  const result = CODEMODS.get(request.name)?.(project, files, request) ?? { count: 0, undone: [] };
  const changed = project.changed();
  if (!request.isDryRun) project.save();
  return { ...result, name: request.name, root: project.root, isDryRun: request.isDryRun, changed };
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
  const { name, count, undone, changed, root } = report;
  const summary = `${name}: ${count} ${report.isDryRun ? "to change" : "changed"}, in ${changed.length} files.`;
  if (undone.length === 0) return summary;
  const files = undone.map((file) => `  ${path.relative(root, file)}`);
  return [summary, "Left as they were, since the change would cause a type error or needs a person:", ...files].join("\n");
}
