/** Whether a function can move within its list without changing what the code does, and the block of code that would move, for `stepdown-order`. */
import type { SourceCode } from "eslint";

import { asTs, hasUseStrictDirective, isFunction, isModule } from "../../lib/ast.ts";
import type { Node } from "../../lib/ast.types.ts";
import type { Decoratable } from "../../lib/classes.types.ts";
import { crossesDirective } from "../../lib/directive-crossing.ts";
import { blockOf } from "../../lib/moves.ts";
import type { Block } from "../../lib/moves.types.ts";
import type { List, Unit } from "./stepdown-order.types.ts";
import { declaredName, unwrap } from "./stepdown-statements.ts";

/**
 * The block `unit` of `list` would move as, or `null` when it cannot move: a catalog condition fails, it shares a line, or it
 * holds a region directive.
 */
export function movableBlock(list: List, unit: Unit): Block | null {
  if (unwrap(list.statements[unit.index]).type !== "FunctionDeclaration" || !canMove(list, unit)) return null;
  const block = blockOf(list.sourceCode, list.statements[unit.start], list.statements[unit.index]);
  return block && !crossesDirective(list.sourceCode, [block], block.range[0]) ? block : null;
}

/** Whether the catalog's conditions for moving `unit` within `list` hold: strict code, directly in a body, no duplicate name, no decorator. */
function canMove(list: List, unit: Unit): boolean {
  const { sourceCode, statements, container, graph } = list;
  const isInBody = container.type === "Program" || (container.type === "BlockStatement" && isFunction(container.parent));
  if (!isInBody || !isStrict(sourceCode, container)) return false;
  const group = new Set(statements.slice(unit.start, unit.index + 1).map(unwrap));
  const name = declaredName(statements[unit.index]);
  const variable = graph.variables.get(unit.index);
  if (variable && variable.defs.some((definition) => !group.has(asTs(definition.node)))) return false;
  if (statements.some((statement) => !group.has(unwrap(statement)) && declaredName(statement) === name)) return false;
  return [...group].every((node) => ((node as Decoratable).decorators ?? []).length === 0);
}

/** Whether the code at `node` in `sourceCode` is strict-mode code. */
function isStrict(sourceCode: SourceCode, node: Node): boolean {
  if (isModule(sourceCode)) return true;
  for (let current: Node | undefined = node; current; current = current.parent) {
    if (makesStrict(current)) return true;
  }
  return false;
}

/** Whether `node` makes the code inside it strict: a class body, or a program or function body with a `"use strict"` directive. */
function makesStrict(node: Node): boolean {
  if (node.type === "ClassBody") return true;
  if (node.type === "Program") return hasUseStrictDirective(node.body);
  return isFunction(node) && node.body.type === "BlockStatement" && hasUseStrictDirective(node.body.body);
}
