/** The fix of `stepdown-order`: one edit that takes every function that has to move out of its list and puts it back below its first caller. */
import type { Rule, SourceCode } from "eslint";

import type { Node, Token } from "../../lib/ast.types.ts";
import { crossesDirective } from "../../lib/directive-crossing.ts";
import { endOfLineAfter, insertedAfter, mergeAdjacent, removeBlock } from "../../lib/moves.ts";
import type { Block } from "../../lib/moves.types.ts";
import { movableBlock } from "./stepdown-movable-block.ts";
import type { Insertion, List, Unit } from "./stepdown-order.types.ts";
import { settle } from "./stepdown-settled-order.ts";

/** One fix for the whole `list`: every one of its `units` that has to move goes below its first caller, so one pass settles the list. */
export function listFix(list: List, units: Unit[]): Rule.ReportFixer | null {
  const blocks = movableBlocks(list, units);
  const settled = settle(list.graph.edges, units.map((unit) => unit.index), new Set(blocks.keys()));
  if (!settled) return null;
  const moved = new Map([...blocks].filter(([unit]) => settled.moved.has(unit)));
  const groups = groupsAfterAnchors(settled.order, moved);
  const inserts = groups && insertions(list, groups);
  return inserts && moveFix(list.sourceCode, moved.values().toArray().toSorted((a, b) => a.range[0] - b.range[0]), inserts);
}

/** The block each of `units` that can move would move as, by its index in `list`. */
function movableBlocks(list: List, units: Unit[]): Map<number, Block> {
  const blocks = new Map<number, Block>();
  for (const unit of units) {
    const block = movableBlock(list, unit);
    if (block) blocks.set(unit.index, block);
  }
  return blocks;
}

/** The fix that removes the `removed` blocks from `sourceCode` and makes the `inserts`. */
function moveFix(sourceCode: SourceCode, removed: Block[], inserts: Insertion[]): Rule.ReportFixer {
  return (fixer) => [
    ...mergeAdjacent(sourceCode, removed).flatMap((run) => removeBlock(fixer, sourceCode, run)),
    ...inserts.map(({ at, text }) => fixer.insertTextAfterRange([at, at], text)),
  ];
}

/**
 * The blocks of the `moved` functions, by index, after each statement of `order` that stays, in their new order; `null` when a
 * moved function comes first, with no statement to go after.
 */
function groupsAfterAnchors(order: number[], moved: Map<number, Block>): Map<number, Block[]> | null {
  if (order.length > 0 && moved.has(order[0])) return null;
  const groups = new Map<number, Block[]>();
  let group: Block[] = [];
  for (const unit of order) {
    const block = moved.get(unit);
    if (block) group.push(block);
    else groups.set(unit, group = []);
  }
  return groups;
}

/** The insertions that put each of `groups` after the statement of `list` it follows, or `null` when one cannot be made safely. */
function insertions(list: List, groups: Map<number, Block[]>): Insertion[] | null {
  const nonEmpty = [...groups].filter(([, group]) => group.length > 0);
  const result = nonEmpty.map(([anchor, group]) => insertionAfter(list.sourceCode, list.statements[anchor], group));
  return result.includes(null) ? null : (result as Insertion[]);
}

/** The insertion into `sourceCode` that puts `blocks` after the statement `anchor`, or `null` when it cannot be made safely. */
function insertionAfter(sourceCode: SourceCode, anchor: Node, blocks: Block[]): Insertion | null {
  const at = endOfLineAfter(sourceCode, anchor);
  if (at === null || crossesDirective(sourceCode, blocks, at)) return null;
  return { at, text: movedText(sourceCode, anchor, blocks) };
}

/** The moved `blocks` as one text, each laid out after the one before it in `sourceCode`, the first after `anchor`. */
function movedText(sourceCode: SourceCode, anchor: Node, blocks: Block[]): string {
  let previous = sourceCode.getLastToken(anchor as never) as Token;
  let text = "";
  for (const block of blocks) {
    text += insertedAfter(sourceCode, previous, block);
    previous = block.lastToken;
  }
  return text;
}
