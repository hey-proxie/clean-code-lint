/** What `ts-types-in-types-file` reports in a file, as TypeScript's own nodes. The rule itself is run, so the codemod moves what the rule asks for and nothing else. */
import path from "node:path";

import { Linter } from "eslint";
import ts from "typescript";
import tseslint from "typescript-eslint";

import rule from "../../rules/typescript/ts-types-in-types-file.ts";
import type { ParsedFile } from "../index.types.ts";
import type { ReportedType } from "./index.types.ts";
import { isNamedType, isShape } from "./node-kinds.ts";

const RULE = "clean-code/ts-types-in-types-file";
const CONFIG: Linter.Config[] = [{
  files: ["**/*.{ts,tsx,mts,cts}"],
  plugins: { "clean-code": { rules: { "ts-types-in-types-file": rule } } },
  languageOptions: { parser: tseslint.parser },
  linterOptions: { reportUnusedDisableDirectives: "off" },
  rules: { [RULE]: "error" },
}];

/**
 * The types the rule reports in `parsed`, a file of the project at `root`.
 * @param root the directory of the project
 * @param parsed the file
 */
export function reportedTypes(root: string, parsed: ParsedFile): ReportedType[] {
  const linter = new Linter({ cwd: root });
  const messages = linter.verify(parsed.source.text, CONFIG, { filename: path.relative(root, parsed.file) });
  const failure = messages.find(({ fatal, ruleId }) => fatal || ruleId === null);
  if (failure) throw new Error(`${parsed.file} could not be checked: ${failure.message}`);
  return messages.filter(({ ruleId }) => ruleId === RULE).map((message) => typeAt(parsed.source, message)).filter((type) => type !== undefined);
}

function typeAt(source: ts.SourceFile, { line, column }: Linter.LintMessage): ReportedType | undefined {
  const start = source.getPositionOfLineAndCharacter(line - 1, column - 1);
  const visit = (node: ts.Node): ReportedType | undefined => {
    if (isNamedType(node) ? node.name.getStart(source) === start : isShape(node) && node.getStart(source) === start) return node as ReportedType;
    return node.pos <= start && start < node.end ? ts.forEachChild(node, visit) : undefined;
  };
  return visit(source);
}
