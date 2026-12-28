import type { Rule, SourceCode } from "eslint";

import type { Comment } from "./ast.types.ts";

export type Location = NonNullable<Comment["loc"]>;

/** Whether a comment passes a test. */
export type CommentTest = (comment: Comment) => boolean;

/** What an edit of a comment works with: the fixer that makes the fix, and the file the comment is in. */
export interface CommentEdit {
  fixer: Rule.RuleFixer;
  sourceCode: SourceCode;
}

/** Whether to keep the comment at `index` of its run. */
export type CommentFilter = (comment: Comment, index: number) => boolean;

/** One line of a comment's text: its decoration (indentation, a leading `*`, the space after) and its content. */
export interface CommentLine {
  prefix: string;
  content: string;
}
