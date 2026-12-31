/** `document-comments`: makes a comment above a declaration, or at the top of a file, the doc comment it is meant to be, for `ai-no-inline-comments`. */
import type { CodemodResult } from "../codemod-command.types.ts";
import type { ParsedFile, TextEdit } from "../index.types.ts";
import type { Project } from "../project.ts";
import { edited } from "../text-edits.ts";
import { withoutNewErrors } from "../type-errors.ts";
import { commentRuns } from "./comment-runs.ts";
import type { CommentRun } from "./document-comments.types.ts";
import { commentWords, documentComment, isAbout } from "./document-text.ts";
import { documentedPlaces } from "./documented-places.ts";

/** A doc comment without tags, and the line break and indent after it. */
const PLAIN_DOCUMENT = /\/\*\*(?:(?!\*\/)[^@])*\*\/\r?\n[\t ]*$/;

/**
 * Changes the comments in each of `files`.
 * @param project the project they are in
 * @param files the paths of the files
 */
export function documentComments(project: Project, files: readonly string[]): CodemodResult {
  const counts = files.map((file) => withoutNewErrors(project, [file], () => changeComments(project, file)));
  return { count: counts.reduce((sum: number, count) => sum + (count ?? 0), 0), undone: files.filter((_, index) => counts[index] === null) };
}

function changeComments(project: Project, file: string): number {
  const parsed = project.parsed(file);
  const edits = commentEdits(parsed, commentRuns(project.root, parsed));
  if (edits.length > 0) project.write(file, edited(parsed.source.text, edits));
  return edits.length;
}

function commentEdits({ source }: ParsedFile, runs: readonly CommentRun[]): TextEdit[] {
  const { text } = source;
  const places = documentedPlaces(source);
  const firstCode = source.statements[0]?.getStart(source) ?? text.length;
  const documenting = runs.filter((run) => places.has(run.end + spaceAfter(text, run.end)) || run.end <= firstCode);
  return documenting.map((run) => documentEdit(text, run)).filter((edit) => edit !== undefined);
}

/** How far the next line of `text` starts from `end`, its indent included, or -1 when an empty line or the end of the file comes first. */
function spaceAfter(text: string, end: number): number {
  const [space = ""] = /^[\t ]*\r?\n[\t ]*(?=\S)/.exec(text.slice(end)) ?? [];
  return space.length || -1;
}

/**
 * The change to `text` that makes `run` a doc comment, joined to one right above it. It is `undefined` for a run that documents nothing,
 * and for one below a doc comment with tags or above another doc comment, where a person has to say what goes where.
 */
function documentEdit(text: string, run: CommentRun): TextEdit | undefined {
  const words = commentWords(text.slice(run.start, run.end));
  const before = text.slice(0, run.start);
  const [above = ""] = PLAIN_DOCUMENT.exec(before) ?? [];
  const isBelowOther = above === "" && /\*\/\r?\n[\t ]*$/.test(before);
  const isAboveOther = text.startsWith("/**", run.end + spaceAfter(text, run.end));
  if (isBelowOther || isAboveOther || !isAbout(words)) return undefined;
  const lines = above === "" ? words : [...commentWords(above.trimEnd()), "", ...words];
  return { start: run.start - above.length, end: run.end, text: documentComment(lines, /[\t ]*$/.exec(before)?.[0] ?? "") };
}
