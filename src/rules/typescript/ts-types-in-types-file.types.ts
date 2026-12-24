import type { TSESTree } from "../../lib/ast.ts";

/** A type with a name of its own. */
export type TypeDeclaration = TSESTree.TSInterfaceDeclaration | TSESTree.TSTypeAliasDeclaration;

/** A type that gives a new shape in the place where it is written. */
export type InlineShape = TSESTree.TSTypeLiteral | TSESTree.TSFunctionType | TSESTree.TSConstructorType | TSESTree.TSMappedType;

/** What the rule reports: each is a definition, and belongs in a types file. */
export type TypeDefinition = TypeDeclaration | InlineShape;
