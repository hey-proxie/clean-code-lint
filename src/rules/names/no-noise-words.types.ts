import type { TSESTree } from "../../lib/ast.ts";

/** A suffix that repeats a type, with the type's keyword and wrapper object. */
export interface TypeSuffix {
  suffix: string;
  keyword: string;
  wrapper: string;
}

export type Property = TSESTree.PropertyDefinition | TSESTree.AccessorProperty | TSESTree.TSAbstractPropertyDefinition | TSESTree.TSAbstractAccessorProperty | TSESTree.TSPropertySignature;

export type ClassNode = TSESTree.ClassDeclaration | TSESTree.ClassExpression;

/** The message to report for a noisy name, and its data. */
export interface NoiseReport {
  messageId: string;
  data: Record<string, string>;
}

/** A node that may have a type annotation. */
export interface MaybeAnnotated {
  typeAnnotation?: TSESTree.TSTypeAnnotation;
}
