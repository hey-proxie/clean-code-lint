/** Which functions declared directly in a list of statements call which others in it, for `stepdown-order`. */
import type { Scope } from "eslint";

import { asTs, isFunction } from "../../lib/ast.ts";
import type { Node } from "../../lib/ast.types.ts";
import { childOf } from "../../lib/moves.ts";
import { addEdge } from "./stepdown-call-graph.ts";
import type { ListGraph, Siblings, Statement } from "./stepdown-order.types.ts";
import { unwrap } from "./stepdown-statements.ts";

/** Who calls whom among the functions declared directly in the list of statements `siblings`. */
export function listGraph(siblings: Siblings): ListGraph {
  const graph: ListGraph = { edges: new Map(), variables: new Map() };
  for (const [callee, statement] of siblings.statements.entries()) {
    const declaration = unwrap(statement);
    if (declaration.type === "FunctionDeclaration" || declaration.type === "VariableDeclaration") addDeclaration(siblings, graph, callee);
  }
  return graph;
}

/** Adds what the declaration at `callee` in `siblings` declares to `graph`: a function's variable, and the calls to it from sibling functions. */
function addDeclaration(siblings: Siblings, graph: ListGraph, callee: number): void {
  const declaration = unwrap(siblings.statements[callee]);
  for (const variable of siblings.sourceCode.getDeclaredVariables(declaration as never)) {
    if (isOwnName(declaration, variable)) graph.variables.set(callee, variable);
    for (const caller of siblingCallers(siblings, variable, callee)) addEdge(graph.edges, caller, callee);
  }
}

/**
 * Whether `variable` is the name that `declaration`, a function declaration, declares. ESLint lists a function's parameters
 * among its declared variables too, after its name, so the name has to be picked out rather than taken as the last one.
 */
function isOwnName(declaration: Node, variable: Scope.Variable): boolean {
  return declaration.type === "FunctionDeclaration" && variable.name === declaration.id?.name;
}

/** The indexes of the sibling functions among the `statements` of `container`, other than `callee` itself, that call `declared`. */
function siblingCallers({ statements, container }: Siblings, declared: Scope.Variable, callee: number): number[] {
  return declared.references.flatMap((reference) => {
    const identifier = asTs(reference.identifier);
    const sibling = childOf(identifier, container);
    const caller = sibling ? statements.indexOf(sibling as Statement) : -1;
    return caller !== -1 && caller !== callee && isCallFromFunction(statements[caller], identifier) ? caller : [];
  });
}

/** Whether `reference`, inside the list statement `sibling`, is a call from a function: a declaration or a `const f = () => …`. */
function isCallFromFunction(sibling: Node, reference: Node): boolean {
  const declaration = unwrap(sibling);
  if (declaration.type === "FunctionDeclaration") return true;
  if (declaration.type !== "VariableDeclaration") return false;
  for (let current: Node | undefined = reference; current && current !== declaration; current = current.parent) {
    if (isFunction(current) && current.parent?.type === "VariableDeclarator" && current.parent.parent === declaration) return true;
  }
  return false;
}
