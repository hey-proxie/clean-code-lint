/** The order a list of functions ends in once each function that can move is below its first caller, for the fix of `stepdown-order`. */
import { callersOf, earliest } from "./stepdown-call-graph.ts";
import type { Misplacement, SettledOrder } from "./stepdown-order.types.ts";

/**
 * The order `units` settle in when each misplaced `movable` function moves to just after its first caller in `edges`, repeated
 * until none is misplaced: what `--fix` passes would reach one move at a time, computed at once so one pass is enough.
 * `null` when it does not settle.
 */
export function settle(edges: Map<number, Set<number>>, units: number[], movable: Set<number>): SettledOrder | null {
  const order = [...units];
  const moved = new Set<number>();
  const callers = new Map([...movable].map((unit) => [unit, callersOf(edges, unit)]));
  for (let step = 0; step <= order.length * order.length; step++) {
    const misplaced = firstMisplaced(order, callers);
    if (misplaced) moveBelowCaller(order, moved, misplaced);
    else return { order, moved };
  }
  return null;
}

/** The first movable function in `order` that is above its first caller; `callers` holds the callers of each movable one, and no others. */
function firstMisplaced(order: number[], callers: Map<number, number[]>): Misplacement | null {
  const position = (index: number) => order.indexOf(index);
  for (const unit of order) {
    const caller = earliest(callers.get(unit) ?? [], position);
    if (caller !== null && position(caller) > position(unit)) return { unit, caller };
  }
  return null;
}

/** Moves `unit` to just after `caller` in `order`, and records in `moved` that it moved. */
function moveBelowCaller(order: number[], moved: Set<number>, { unit, caller }: Misplacement): void {
  order.splice(order.indexOf(unit), 1);
  order.splice(order.indexOf(caller) + 1, 0, unit);
  moved.add(unit);
}
