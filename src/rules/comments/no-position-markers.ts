import type { Rule } from "eslint";

import type { Comment } from "../../lib/ast.types.ts";
import { commentLines, joinLines, replaceCommentText, sourceComments, withoutLines } from "../../lib/comment-text.ts";
import type { CommentLine } from "../../lib/comment-text.types.ts";
import { defineRule } from "../../lib/define-rule.ts";
import { isDirectiveComment, isDocumentComment } from "../../lib/safe-fix.ts";
import { runsIn } from "./banner-runs.ts";
import type { Banner, BannerOptions, CommentBody, CommentForm, LinePlace, Run, RunDescription } from "./no-position-markers.types.ts";

const DEFAULT_LENGTH = 5;

function reportBanner(context: Rule.RuleContext, comment: Comment, length: number): void {
  if (isDirectiveComment(comment)) return;
  const banner = findBanner(comment, length);
  if (!banner) return;
  context.report({
    loc: comment.loc,
    messageId: "banner",
    data: describeFirstRun(banner),
    fix: (fixer) => replaceCommentText({ fixer, sourceCode: context.sourceCode }, comment, withoutBanner(banner)),
  });
}

/** The banner runs of `comment` at least `length` long, or null when it has none. */
function findBanner(comment: Comment, length: number): Banner | null {
  const { lines, movedStar } = linesOf(comment);
  const isDocument = isDocumentComment(comment);
  const runs = lines.map((_, index) => bannerRunsOnLine(lines, index, { isDocument, length }));
  return runs.some((found) => found.length > 0) ? { comment, lines, runs, movedStar } : null;
}

/**
 * The banner runs at least `length` long on line `index` of `lines`. In a doc comment (`isDocument`), a Markdown rule is not a
 * banner, and neither is a run inside a Markdown code span (`` `/****** Section ******\/` ``): that quotes code, as a doc
 * comment about banners does.
 */
function bannerRunsOnLine(lines: CommentLine[], index: number, { isDocument, length }: BannerOptions): Run[] {
  if (!isDocument) return runsIn(lines[index].content, length);
  if (isMarkdownRule(lines, index, { isDocument })) return [];
  const text = lines[index].content;
  const spans = codeSpans(text);
  return runsIn(text, length).filter((run) => spans.every((span) => span.start >= run.start || run.end > span.end));
}

/** The Markdown code spans of the line `text`: from each opening backtick to its closing one. An unclosed backtick opens none. */
function codeSpans(text: string): Run[] {
  const ticks = Array.from(text.matchAll(/`/g), (match) => match.index);
  const spans: Run[] = [];
  for (let index = 0; index + 1 < ticks.length; index += 2) spans.push({ start: ticks[index], end: ticks[index + 1] });
  return spans;
}

/** The length and the character of the first banner run in `runs`, read from `lines`, for the message. */
function describeFirstRun({ lines, runs }: Banner): RunDescription {
  const index = runs.findIndex((found) => found.length > 0);
  const first = runs[index][0];
  return { count: String(first.end - first.start), character: lines[index].content[first.start] };
}

/**
 * The text of `comment` with the banner `runs` removed from its `lines`, and the lines that held only runs deleted. When
 * `movedStar`, the opening `*` that `linesOf` moved into the decoration goes with its run.
 */
function withoutBanner({ comment, lines, runs, movedStar }: Banner): string {
  const rewritten = lines.map((line, index) => {
    const place = { first: index === 0, last: index === lines.length - 1, block: comment.type === "Block", movedStar };
    return runs[index].length === 0 ? line : rewriteLine(line, runs[index], place);
  });
  const emptied = new Set(rewritten.flatMap((line, index) => (runs[index].length > 0 && line.content === "" ? index : [])));
  return joinLines(comment, withoutLines(comment, rewritten, emptied));
}

/**
 * Whether line `index` of `lines`, in a doc comment (`isDocument`), is only a run under a line of text (a Markdown heading
 * underline), or a Markdown table rule.
 */
function isMarkdownRule(lines: CommentLine[], index: number, { isDocument }: CommentForm): boolean {
  const text = lines[index].content.trim();
  const above = index > 0 ? lines[index - 1].content.trim() : "";
  if (!isDocument || above === "" || /^(.)\1*$/u.test(above)) return false;
  return /^(.)\1*$/u.test(text) || (text.includes("|") && above.includes("|") && /^[\s|:-]+$/.test(text));
}

/**
 * The lines of `comment`. In a block comment opening with `/**` that is not a doc comment (`/*******`), the first `*` is
 * moved into the decoration, so JSDoc's opening never counts towards a run.
 */
function linesOf(comment: Comment): CommentBody {
  const lines = commentLines(comment);
  const first = lines[0];
  const isStarMoved = comment.type === "Block" && !isDocumentComment(comment) && first.content.startsWith("*");
  if (isStarMoved) lines[0] = { prefix: `${first.prefix}*`, content: first.content.slice(1) };
  return { lines, movedStar: isStarMoved };
}

/**
 * `line` with its `runs` removed. Text that a run kept apart from the comment's delimiters, which `place` locates, stays
 * one space away from them, so `/****** Section ******\/` becomes `/* Section *\/` and `//===== Section` becomes `// Section`.
 */
function rewriteLine(line: CommentLine, runs: Run[], place: LinePlace): CommentLine {
  const content = withoutRuns(line.content, runs);
  if (content.trim() === "") return { ...line, content: "" };
  const prefix = place.first && runs[0].start === 0 ? openingPrefix(line.prefix, place) : line.prefix;
  const textEnd = line.content.trimEnd().length;
  const doesRunToClose = place.block && place.last && runs.some((run) => run.end >= textEnd);
  return { prefix, content: doesRunToClose ? withTrailingSpace(content) : content };
}

/** The opening delimiter in `prefix`, without the `*` that `place` says was moved into the decoration, and one space after it. */
function openingPrefix(prefix: string, place: LinePlace): string {
  const opening = place.movedStar ? prefix.slice(0, -1) : prefix;
  return withTrailingSpace(opening);
}

function withTrailingSpace(text: string): string {
  return /[ \t]$/.test(text) ? text : `${text} `;
}

/** `content` with each of `runs` and the blank space around it removed, keeping one space between text on both sides. */
function withoutRuns(content: string, runs: Run[]): string {
  let text = content;
  for (const run of runs.toReversed()) text = withoutRun(text, run);
  return text;
}

/** `text` with `run` and the blank space around it removed, keeping one space between text on both sides. */
function withoutRun(text: string, run: Run): string {
  let left = run.start;
  let right = run.end;
  while (left > 0 && /[ \t]/.test(text[left - 1])) left -= 1;
  while (right < text.length && /[ \t]/.test(text[right])) right += 1;
  const before = text.slice(0, left);
  const after = text.slice(right);
  return before + (before.trim() === "" || after.trim() === "" ? "" : " ") + after;
}

export default defineRule<[number]>({
  name: "no-position-markers",
  type: "suggestion",
  description: "Remove banner comments made of long runs of punctuation.",
  why: "A banner draws the eye away from the code, and a file that needs one to find its parts is usually several files.",
  source: { entry: "CMT-07", title: "Clean Code, 2nd Edition", section: "chapter 5 Comments § Position Markers" },
  fixable: "code",
  schema: [{ type: "integer", minimum: 2, default: DEFAULT_LENGTH }],
  defaultOptions: [DEFAULT_LENGTH],
  messages: {
    banner: {
      problem: "This comment is a position marker: a run of {{count}} `{{character}}` characters.",
      refactor: "remove the banner; if the functions below it belong together, let their names and order show it, or move them into their own module.",
    },
  },
  create(context) {
    const length = (context.options[0] as number | undefined) ?? DEFAULT_LENGTH;
    return {
      Program() {
        for (const comment of sourceComments(context.sourceCode)) reportBanner(context, comment, length);
      },
    };
  },
});
