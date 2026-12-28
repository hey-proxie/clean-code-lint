import type { TSESTree } from "@typescript-eslint/types";
import type { AST, Rule, SourceCode } from "eslint";

export type Node = TSESTree.Node;

export type Token = AST.Token;

export type Comment = ReturnType<SourceCode["getAllComments"]>[number] & Pick<Node, "loc" | "range">;

export type Fixer = Rule.RuleFixer;

export type Fix = Rule.Fix;

export type FunctionNode = TSESTree.FunctionDeclaration | TSESTree.FunctionExpression | TSESTree.ArrowFunctionExpression;

/** Where a piece of text starts, and where it ends. */
export type Range = [number, number];
