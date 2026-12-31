/** What `unicorn/name-replacements` reports in a file, as TypeScript's own nodes. The rule itself is run, with the settings `recommended` has. */
import type { Linter } from "eslint";
import unicorn from "eslint-plugin-unicorn";
import ts from "typescript";

import { UNICORN_SETTINGS } from "../../unicorn-rules.ts";
import type { ParsedFile } from "../index.types.ts";
import { lintReports } from "../lint-reports.ts";
import type { ReportedName } from "./index.types.ts";

const RULE = "unicorn/name-replacements";
const CONFIG: Linter.Config = { plugins: { unicorn }, rules: { [RULE]: UNICORN_SETTINGS["name-replacements"] as Linter.RuleEntry } };

/**
 * The names the rule reports in a file, each with what it offers.
 * @param root the directory of the project
 * @param parsed the file
 */
export function reportedNames(root: string, parsed: ParsedFile): ReportedName[] {
  return lintReports(root, parsed, CONFIG).map((message) => reportedName(parsed.source, message)).filter((reported) => reported !== undefined);
}

function reportedName(source: ts.SourceFile, message: Linter.LintMessage): ReportedName | undefined {
  const name = identifierAt(source, message);
  return name && { name, choices: choicesIn(message.message) };
}

function identifierAt(source: ts.SourceFile, { line, column }: Linter.LintMessage): ts.Identifier | undefined {
  const start = source.getPositionOfLineAndCharacter(line - 1, column - 1);
  const visit = (node: ts.Node): ts.Identifier | undefined => {
    if (ts.isIdentifier(node) && node.getStart(source) === start) return node;
    return node.pos <= start && start < node.end ? ts.forEachChild(node, visit) : undefined;
  };
  return visit(source);
}

/**
 * The names in a message of the rule: each one in backticks after the first, which is the name it reports.
 * @param message what the rule says
 */
function choicesIn(message: string): string[] {
  return message.matchAll(/`([^`]+)`/g).drop(1).map(([, name]) => name).toArray();
}
