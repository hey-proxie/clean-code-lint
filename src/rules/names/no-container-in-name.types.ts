import type { Node } from "../../lib/ast.types.ts";

export type Container = "List" | "Array" | "Map" | "Set";

export type NameCheck = (identifier: Node) => void;
