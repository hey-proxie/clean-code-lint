/** What `ts-types-in-types-file` reports in a file, as TypeScript's own nodes. The rule itself is run, so the codemod moves what the rule asks for and nothing else. */
import type { Linter } from "eslint";
import ts from "typescript";

import rule from "../../rules/typescript/ts-types-in-types-file.ts";
import type { ParsedFile } from "../index.types.ts";
import { lintReports } from "../lint-reports.ts";
import type { ReportedType } from "./index.types.ts";
import { isNamedType, isShape } from "./node-kinds.ts";

const RULE = "clean-code/ts-types-in-types-file";
const CONFIG: Linter.Config = { plugins: { "clean-code": { rules: { "ts-types-in-types-file": rule } } }, rules: { [RULE]: "error" } };

/**
 * The types the rule reports in `parsed`, a file of the project at `root`.
 * @param root the directory of the project
 * @param parsed the file
 */
export function reportedTypes(root: string, parsed: ParsedFile): ReportedType[] {
  return lintReports(root, parsed, CONFIG).map((message) => typeAt(parsed.source, message)).filter((type) => type !== undefined);
}

function typeAt(source: ts.SourceFile, { line, column }: Linter.LintMessage): ReportedType | undefined {
  const start = source.getPositionOfLineAndCharacter(line - 1, column - 1);
  const visit = (node: ts.Node): ReportedType | undefined => {
    if (isNamedType(node) ? node.name.getStart(source) === start : isShape(node) && node.getStart(source) === start) return node as ReportedType;
    return node.pos <= start && start < node.end ? ts.forEachChild(node, visit) : undefined;
  };
  return visit(source);
}
