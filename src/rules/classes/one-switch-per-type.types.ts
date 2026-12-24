import type { TSESTree } from "../../lib/ast.ts";

/** For each class body, the first `switch` on each of its type codes, keyed by the code's name (with `static ` before a static one). */
export type FirstSwitches = Map<TSESTree.ClassBody, Map<string, TSESTree.SwitchStatement>>;
