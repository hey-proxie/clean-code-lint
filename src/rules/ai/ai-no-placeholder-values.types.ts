import type { TSESTree } from "../../lib/ast.ts";

export interface Options {
  patterns?: string[];
}

export type ModuleSourceNode = TSESTree.ImportDeclaration | TSESTree.ExportNamedDeclaration | TSESTree.ExportAllDeclaration | TSESTree.ImportExpression;

/** Checks the `text` of one string. */
export type StringCheck = (node: TSESTree.Node, text: string) => void;
