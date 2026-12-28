/**
 * Walking the nodes under a node, with or without the functions and classes nested in it. It reads only the syntax tree,
 * so it works the same under ESLint and Oxlint.
 */
import { isFunction } from "../ast.ts";
import type { Node } from "../ast.types.ts";
import type { MaybeNode, NodeVisitor } from "./node-walk.types.ts";

const SKIPPED_KEYS = new Set(["parent", "loc", "range", "start", "end", "type", "typeAnnotation", "returnType", "typeParameters", "decorators"]);

/**
 * Calls `visit` on every node under `root` that runs when `root` runs: nested functions and classes are visited but not
 * entered. `walkIntoFunctions` enters them too.
 */
export function walk(root: Node, visit: NodeVisitor): void {
  for (const child of childNodes(root)) {
    visit(child);
    if (!opensScope(child)) walk(child, visit);
  }
}

/** Calls `visit` on every node under `root`, entering nested functions and classes. */
export function walkIntoFunctions(root: Node, visit: NodeVisitor): void {
  for (const child of childNodes(root)) {
    visit(child);
    walkIntoFunctions(child, visit);
  }
}

/** Whether `node` is a function or a class, whose code does not run when the code around it runs. */
function opensScope(node: Node): boolean {
  return isFunction(node) || node.type === "ClassDeclaration" || node.type === "ClassExpression";
}

/** The child nodes of `node`, in no particular order, read from its own keys so it works with either linter's tree. */
export function childNodes(node: Node): Node[] {
  const children: Node[] = [];
  for (const [key, value] of Object.entries(node)) {
    if (SKIPPED_KEYS.has(key)) continue;
    if (Array.isArray(value)) children.push(...value.filter(isNode));
    else if (isNode(value)) children.push(value);
  }
  return children;
}

function isNode(value: unknown): value is Node {
  return typeof value === "object" && value !== null && typeof (value as MaybeNode).type === "string";
}
