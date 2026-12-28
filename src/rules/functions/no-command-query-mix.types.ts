import type * as ts from "typescript";

import type { FunctionNode, Node } from "../../lib/ast.types.ts";

export interface Options {
  checkMethodCalls?: boolean;
}

/** The parts of typescript-eslint's parser services this rule reads, when type information is present. */
export interface TypeServices {
  program: ts.Program;
  esTreeNodeToTSNodeMap: { get(node: Node): ts.Node };
  tsNodeToESTreeNodeMap: { get(node: ts.Node): Node | undefined };
}

export type ConditionCheck = (test: Node) => void;

export type CommandWriteFinder = (functionNode: FunctionNode) => Node | null;

/** A node that may know its place in the text. */
export interface MaybeRanged {
  range?: [number, number];
}
