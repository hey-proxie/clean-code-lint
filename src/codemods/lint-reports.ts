/** Runs one lint rule on a file as the project holds it now, so a codemod changes what the rule reports and nothing else. */
import path from "node:path";

import { Linter } from "eslint";
import tseslint from "typescript-eslint";

import type { ParsedFile } from "./index.types.ts";

/**
 * What a rule reports in a file.
 * @param root the directory of the project
 * @param parsed the file
 * @param config turns on the one rule
 */
export function lintReports(root: string, parsed: ParsedFile, config: Linter.Config): Linter.LintMessage[] {
  const linter = new Linter({ cwd: root });
  const setup: Linter.Config = { files: ["**/*.{ts,tsx,mts,cts}"], languageOptions: { parser: tseslint.parser }, linterOptions: { reportUnusedDisableDirectives: "off" } };
  const messages = linter.verify(parsed.source.text, [{ ...setup, ...config }], { filename: path.relative(root, parsed.file) });
  const failure = messages.find(({ fatal, ruleId }) => fatal || ruleId === null);
  if (failure) throw new Error(`${parsed.file} could not be checked: ${failure.message}`);
  return messages.filter(({ ruleId }) => Object.hasOwn(config.rules ?? {}, ruleId ?? ""));
}
