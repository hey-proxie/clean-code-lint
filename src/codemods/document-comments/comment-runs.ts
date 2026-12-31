/** The comments `ai-no-inline-comments` reports in a file, put together where they are one text. */
import type { Linter } from "eslint";
import type ts from "typescript";

import inlineComments from "../../rules/ai/ai-no-inline-comments.ts";
import commentedOutCode from "../../rules/comments/no-commented-out-code.ts";
import type { ParsedFile } from "../index.types.ts";
import { lintReports } from "../lint-reports.ts";
import type { CommentRun } from "./document-comments.types.ts";

const CONFIG: Linter.Config = {
  plugins: { "clean-code": { rules: { "ai-no-inline-comments": inlineComments, "no-commented-out-code": commentedOutCode } } },
  rules: { "clean-code/ai-no-inline-comments": "error", "clean-code/no-commented-out-code": "error" },
};

/**
 * The runs of comments in `parsed` that explain something, each alone on its lines. Code that was commented out
 * is not one, nor is the rest of a comment that starts at the end of a line of code.
 * @param root the directory of the project
 * @param parsed the file
 */
export function commentRuns(root: string, parsed: ParsedFile): CommentRun[] {
  const reports = lintReports(root, parsed, CONFIG);
  const { text } = parsed.source;
  const comments = reports.filter(({ ruleId }) => ruleId === "clean-code/ai-no-inline-comments").map((report) => rangeOf(parsed.source, report));
  const code = reports.filter(({ ruleId }) => ruleId === "clean-code/no-commented-out-code").map((report) => rangeOf(parsed.source, report));
  const beside = comments.filter((comment) => !isAlone(text, comment));
  const isPartOfOther = (run: CommentRun) => beside.some((comment) => isNextLine(text, comment, run)) || code.some((each) => each.start < run.end && run.start < each.end);
  return joined(text, comments).filter((run) => isAlone(text, run) && !isPartOfOther(run));
}

function rangeOf(source: ts.SourceFile, { line, column, endLine = line, endColumn = column }: Linter.LintMessage): CommentRun {
  return { start: source.getPositionOfLineAndCharacter(line - 1, column - 1), end: source.getPositionOfLineAndCharacter(endLine - 1, endColumn - 1) };
}

function joined(text: string, comments: readonly CommentRun[]): CommentRun[] {
  const runs: CommentRun[] = [];
  for (const comment of comments) {
    const last = runs.at(-1);
    if (last && isAlone(text, last) && isNextLine(text, last, comment)) runs[runs.length - 1] = { start: last.start, end: comment.end };
    else runs.push(comment);
  }
  return runs;
}

function isNextLine(text: string, last: CommentRun, next: CommentRun): boolean {
  return [last, next].every(({ start }) => text.startsWith("//", start)) && /^\r?\n[\t ]*$/.test(text.slice(last.end, next.start));
}

function isAlone(text: string, { start, end }: CommentRun): boolean {
  return /(?:^|\n)[\t ]*$/.test(text.slice(0, start)) && /^[\t ]*(?:\r?\n|$)/.test(text.slice(end));
}
