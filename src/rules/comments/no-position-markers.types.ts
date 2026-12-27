import type { Comment } from "../../lib/ast.types.ts";
import type { CommentLine } from "../../lib/comment-text.types.ts";

export interface Run {
  start: number;
  end: number;
}

/** A comment with a banner: its lines, and the banner runs found on each line. */
export interface Banner {
  comment: Comment;
  lines: CommentLine[];
  runs: Run[][];
  movedStar: boolean;
}

/** How a banner is looked for: in a doc comment or not, and from what length. */
export interface BannerOptions {
  isDocument: boolean;
  length: number;
}

/** How a message describes a run of characters. */
export type RunDescription = {
  count: string;
  character: string;
};

/** Whether a comment is a doc comment. */
export interface CommentForm {
  isDocument: boolean;
}

/** The lines of a comment, and whether the star that opens a doc comment was moved into the first. */
export interface CommentBody {
  lines: CommentLine[];
  movedStar: boolean;
}

export interface LinePlace {
  first: boolean;
  last: boolean;
  block: boolean;
  movedStar: boolean;
}
