import ts from "typescript";

import type { NamedType } from "./index.types.ts";

export function isNamedType(node: ts.Node): node is NamedType {
  return ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node);
}

/**
 * Whether `node` writes a shape out in full: an object, a function or a mapped type.
 * @param node a part of a file
 */
export function isShape(node: ts.Node): node is ts.TypeNode {
  return ts.isTypeLiteralNode(node) || ts.isFunctionTypeNode(node) || ts.isConstructorTypeNode(node) || ts.isMappedTypeNode(node);
}
