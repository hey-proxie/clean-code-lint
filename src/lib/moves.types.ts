import type { Range, Token } from "./ast.types.ts";

/** The code a fix moves: some nodes, with the comments attached to them, on lines of their own. */
export interface Block {
  /** From the first attached comment to the end of the last node, or of a comment after it on the same line. */
  range: Range;
  /** The whole lines `range` covers, with the line break after them. */
  lines: Range;
  /** The first and last tokens of the nodes themselves, without the comments. */
  firstToken: Token;
  lastToken: Token;
}

/** A blank line next to removed lines that has to go with them, and whether it is above them or below. */
export interface SurplusBlankLine {
  range: Range;
  isAbove: boolean;
}
