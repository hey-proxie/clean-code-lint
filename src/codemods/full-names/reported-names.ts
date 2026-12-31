/** What `unicorn/name-replacements` reports in a file, as TypeScript's own nodes. The rule itself is run, with the settings `recommended` has. */
import path from "node:path";

import { Linter } from "eslint";
import unicorn from "eslint-plugin-unicorn";
import ts from "typescript";
import tseslint from "typescript-eslint";

import { UNICORN_SETTINGS } from "../../unicorn-rules.ts";
import type { ParsedFile } from "../index.types.ts";
import type { ReportedName } from "./index.types.ts";

const RULE = "unicorn/name-replacements";
const CONFIG: Linter.Config[] = [{
  files: ["**/*.{ts,tsx,mts,cts}"],
  plugins: { unicorn },
  languageOptions: { parser: tseslint.parser },
  linterOptions: { reportUnusedDisableDirectives: "off" },
  rules: { [RULE]: UNICORN_SETTINGS["name-replacements"] as Linter.RuleEntry },
}];

/**
 * The names the rule reports in a file, each with what it offers.
 * @param root the directory of the project
 * @param parsed the file
 */
export function reportedNames(root: string, parsed: ParsedFile): ReportedName[] {
  const linter = new Linter({ cwd: root });
  const messages = linter.verify(parsed.source.text, CONFIG, { filename: path.relative(root, parsed.file) });
  return messages.filter(({ ruleId }) => ruleId === RULE).map((message) => reportedName(parsed.source, message)).filter((reported) => reported !== undefined);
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
