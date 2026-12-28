/** The comments of a file, each with the position it was read from. ESLint's own types leave the position out for comments that a program makes. */
import type { SourceCode } from "eslint";

import type { Comment, Node } from "./ast.types.ts";

/** Every comment of `sourceCode`, a hashbang included, in source order. */
export function commentsIn(sourceCode: SourceCode): Comment[] {
  return sourceCode.getAllComments() as Comment[];
}

/** The comments of `sourceCode` between `node` and the token before it, in source order. */
export function commentsBefore(sourceCode: SourceCode, node: Node): Comment[] {
  return sourceCode.getCommentsBefore(node as never) as Comment[];
}

/** The comments of `sourceCode` between `node` and the token after it, in source order. */
export function commentsAfter(sourceCode: SourceCode, node: Node): Comment[] {
  return sourceCode.getCommentsAfter(node as never) as Comment[];
}
