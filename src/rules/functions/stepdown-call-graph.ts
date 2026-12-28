/**
 * Who calls whom, for `stepdown-order`: a graph from each caller to the functions it calls, all by their index in the list
 * of statements or the class that declares them, and the callers that decide where a function goes.
 */
import type { PositionOf } from "./stepdown-order.types.ts";

/** Records in `edges` that `caller` calls `callee`. */
export function addEdge(edges: Map<number, Set<number>>, caller: number, callee: number): void {
  const callees = edges.get(caller) ?? new Set<number>();
  callees.add(callee);
  edges.set(caller, callees);
}

/** The first caller of `callee` in the call graph `edges`, in source order, ignoring recursion and mutual recursion. */
export function firstCaller(edges: Map<number, Set<number>>, callee: number): number | null {
  return earliest(callersOf(edges, callee));
}

/** The functions that call `callee` in `edges`, leaving out recursion and mutual recursion. */
export function callersOf(edges: Map<number, Set<number>>, callee: number): number[] {
  const direct = edges.entries().filter(([, callees]) => callees.has(callee)).map(([caller]) => caller);
  return direct.filter((caller) => caller !== callee && !reaches(edges, callee, caller)).toArray();
}

/** Cycles in the "calls" graph `edges` are recursion; `from` reaches `to` when following calls from `from` leads to `to`. */
function reaches(edges: Map<number, Set<number>>, from: number, to: number): boolean {
  return reachableFrom(edges, from).has(to);
}

/** Every function that following the calls in `edges` from `from` leads to. */
function reachableFrom(edges: Map<number, Set<number>>, from: number): Set<number> {
  const reached = new Set<number>();
  const queue = [from];
  while (queue.length > 0) {
    const fresh = [...(edges.get(queue.shift() as number) ?? [])].filter((next) => !reached.has(next));
    for (const next of fresh) {
      reached.add(next);
      queue.push(next);
    }
  }
  return reached;
}

/** The first of `callers` by `position` (source order by default). */
export function earliest(callers: number[], position: PositionOf = (index) => index): number | null {
  if (callers.length === 0) return null;
  let first = callers[0];
  for (const caller of callers.slice(1)) if (position(caller) < position(first)) first = caller;
  return first;
}
