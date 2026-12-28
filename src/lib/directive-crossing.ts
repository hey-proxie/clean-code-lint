/**
 * Whether moving code would change what a directive comment covers, for the ordering rules that move blocks (see
 * `moves.ts`).
 */
import type { SourceCode } from "eslint";

import type { Comment, Range } from "./ast.types.ts";
import { commentsIn } from "./comments.ts";
import type { Block } from "./moves.types.ts";
import { isDirectiveComment } from "./safe-fix.ts";

/** Directives that cover the code from them to their closing comment, or to the end of the file. */
const REGION_DIRECTIVE = /^\s*(eslint|oxlint)-(disable|enable)(?![-\w])|^\s*(istanbul|c8|v8|node:coverage)\s+(ignore\s+)?(start|stop|disable|enable)\b|^\s*#(region|endregion)\b/;

/**
 * Whether moving `blocks` to `to` in `sourceCode` would carry code across a directive comment, or carry a region directive
 * to cover other code: a directive between a block's old place and `to` that is not itself moving, or a region directive
 * inside a block.
 */
export function crossesDirective(sourceCode: SourceCode, blocks: Block[], to: number): boolean {
  const directives = commentsIn(sourceCode).filter(isDirectiveComment);
  return blocks.some((block) => {
    const path: Range = [Math.min(block.range[0], to), Math.max(block.range[1], to)];
    return directives.some((directive) => within(directive, path) && blocksMove(directive, block, blocks));
  });
}

/**
 * Whether `directive`, on the path of `block`, stops it moving: one that is not itself moving with `blocks`, or a region
 * directive inside `block`, which would cover other code once moved.
 */
function blocksMove(directive: Comment, block: Block, blocks: Block[]): boolean {
  return !inside(directive, blocks) || (inside(directive, [block]) && REGION_DIRECTIVE.test(directive.value));
}

function inside(comment: Comment, blocks: Block[]): boolean {
  return blocks.some((block) => within(comment, block.range));
}

function within(comment: Comment, [from, until]: Range): boolean {
  const [start, end] = comment.range as Range;
  return start >= from && end <= until;
}
