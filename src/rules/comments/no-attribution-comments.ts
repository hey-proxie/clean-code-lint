import type { Rule } from "eslint";
import { defineRule } from "../../lib/define-rule.ts";
import { isDirectiveComment, removeComment } from "../../lib/safe-fix.ts";
import { commentLines, sourceComments } from "../../lib/comment-text.ts";
import type { Comment } from "../../lib/ast.types.ts";

const WORD = String.raw`\p{Lu}[\p{L}'’-]*\.?`;
/** Two or more capitalised words, an email or an `@handle`. One word is a tool or a class (`Created by ConnectionPool`), not a person. */
const PERSON = String.raw`(?:${WORD}(?:[ \t]+${WORD})+|[\w.+-]+@[\w-]+(?:\.[\w-]+)+|@[\w-]+)`;
const DATE = String.raw`(?:\d{4}-\d{1,2}-\d{1,2}|\d{1,2}-\p{L}{3,9}-\d{2,4}|\d{1,2}\/\d{1,2}\/\d{2,4})`;

/** `Added by`, `Created by` or `Modified by`, a person, then the end of the line or a date. */
const BYLINE = new RegExp(String.raw`\b(?:[Aa]dded|[Cc]reated|[Mm]odified)[ \t]+by[ \t]+${PERSON}[ \t]*(?:[,;:(-]?[ \t]*(?:on[ \t]+)?${DATE}\)?[ \t]*)?\.?[ \t]*$`, "u");
const LEADING_BYLINE = new RegExp(`^${BYLINE.source}`, "u");
const AUTHOR_TAG = /(?:^|\s)@author\b/;

/** Whether a line of `comment` is a byline. Directive comments (`eslint-disable`, `@ts-…`) are never reported. */
function hasByline(comment: Comment): boolean {
  return !isDirectiveComment(comment) && commentLines(comment).some((line) => isByline(line.content.trim()));
}

function isByline(text: string): boolean {
  return AUTHOR_TAG.test(text) || BYLINE.test(text);
}

/** Reports `comment` through `context`, with a fix that deletes it when it holds nothing but bylines. */
function reportByline(context: Rule.RuleContext, comment: Comment): void {
  const sourceCode = context.sourceCode;
  context.report({
    loc: comment.loc!,
    messageId: "byline",
    ...(isOnlyBylines(comment) ? { fix: (fixer: Rule.RuleFixer) => removeComment(fixer, sourceCode, comment) } : {}),
  });
}

/** Whether every line of `comment` with text on it is a byline, so deleting the comment loses nothing else. */
function isOnlyBylines(comment: Comment): boolean {
  const lines = commentLines(comment).map((line) => line.content.trim()).filter(Boolean);
  return lines.every((line) => /^@author\b/.test(line) || LEADING_BYLINE.test(line));
}

export default defineRule({
  name: "no-attribution-comments",
  type: "suggestion",
  description: "Delete bylines and `@author` tags; version control records who changed what.",
  why: "Version control already records who wrote each line, and it stays right when the code changes hands; a byline does not.",
  source: { entry: "CMT-08", title: "Clean Code, 2nd Edition", section: "chapter 5 Comments § Attributions and Bylines" },
  fixable: "code",
  messages: {
    byline: {
      problem: "This comment records who wrote or changed the code.",
      refactor: "delete the byline; `git blame` and `git log` already remember who added what, and when.",
    },
  },
  create(context) {
    return {
      Program() {
        const bylines = sourceComments(context.sourceCode).filter(hasByline);
        for (const comment of bylines) reportByline(context, comment);
      },
    };
  },
});
