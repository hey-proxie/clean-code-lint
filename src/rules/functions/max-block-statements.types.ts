import type { TSESTree } from "../../lib/ast.ts";

export type Options = [{ max?: number }];

/** Reports `body` when it is a block of more than `max` statements; `kind` names the statement it belongs to. */
export type BlockCheck = (body: TSESTree.Node | null | undefined, kind: string) => void;
