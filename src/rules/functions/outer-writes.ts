/** Finds where a function writes to state outside itself, for `no-command-query-mix`: such a function is a command. */
import type { Scope, SourceCode } from "eslint";

import type { FunctionNode, Node } from "../../lib/ast.types.ts";
import { unwrapTs } from "../../lib/classes.ts";
import { walkIntoFunctions } from "../../lib/walks/node-walk.ts";
import type { MaybeRanged } from "./no-command-query-mix.types.ts";

/** The first write in `functionNode` (including the functions nested in it) to state outside `functionNode`, judged through the scopes of `sourceCode`. */
export function outerWrite(sourceCode: SourceCode, functionNode: FunctionNode): Node | null {
  let found: Node | null = null;
  walkIntoFunctions(
    functionNode,
    (node) => {
      const target = found ? null : writeTarget(node);
      if (target && changesOuterState(sourceCode, target, functionNode)) found = target;
    },
  );
  return found;
}

/** What `node`, when an assignment or an update (`++`, `--`), writes to. */
function writeTarget(node: Node): Node | null {
  if (node.type === "AssignmentExpression") return node.left;
  return node.type === "UpdateExpression" ? node.argument : null;
}

/**
 * Whether writing to `target` from inside `functionNode` changes state outside `functionNode`, by the scopes of `sourceCode`: a member of `this`,
 * of a parameter or of an outer variable, or an outer variable itself. Writing to a local variable, or to a member of a local,
 * does not.
 */
function changesOuterState(sourceCode: SourceCode, target: Node, functionNode: FunctionNode): boolean {
  const unwrapped = unwrapTs(target);
  const root = rootOf(unwrapped);
  if (root.type === "ThisExpression") return true;
  if (root.type !== "Identifier") return unwrapped.type === "MemberExpression";
  const variable = findVariable(sourceCode.getScope(root as never), root.name);
  const definition = variable?.defs[0];
  if (!definition) return true;
  const isDeclaredInside = isInside(definition.name as Node, functionNode);
  if (unwrapped.type === "MemberExpression") return !isDeclaredInside || definition.type === "Parameter";
  return !isDeclaredInside;
}

/** The variable `name` refers to in `scope`, found from the innermost scope outwards, or `null` when no scope declares it. */
export function findVariable(scope: Scope.Scope | null, name: string): Scope.Variable | null {
  for (let current = scope; current; current = current.upper) {
    const variable = current.variables.find((candidate) => candidate.name === name);
    if (variable) return variable;
  }
  return null;
}

function isInside(node: Node | MaybeRanged, functionNode: FunctionNode): boolean {
  if (!node.range) return false;
  const [start, end] = node.range;
  return start >= functionNode.range[0] && end <= functionNode.range[1];
}

/** The identifier or `this` that `expression`, a member chain such as `a.b[c].d`, starts from. */
function rootOf(expression: Node): Node {
  let current = unwrapTs(expression);
  while (current.type === "MemberExpression") current = unwrapTs(current.object);
  return current;
}
