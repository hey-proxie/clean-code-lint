import type { TSESTree } from "../../lib/ast.ts";

export type FieldLike = TSESTree.PropertyDefinition | TSESTree.TSAbstractPropertyDefinition | TSESTree.AccessorProperty | TSESTree.TSAbstractAccessorProperty;
