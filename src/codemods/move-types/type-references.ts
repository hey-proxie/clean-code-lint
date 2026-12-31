/** What a type needs from around it: the type parameters it reads, and whether it can stand on its own outside the function it is in. */
import ts from "typescript";

import type { ReportedType } from "./index.types.ts";
import { isNamedType } from "./node-kinds.ts";

/**
 * The type parameters `type` reads that something around it declares, each once.
 * @param checker looks up what a name means
 */
export function outerTypeParameters(checker: ts.TypeChecker, type: ReportedType): ts.TypeParameterDeclaration[] {
  const parameters = declarationsRead(checker, type).filter((declaration) => ts.isTypeParameterDeclaration(declaration));
  return [...new Set(parameters.filter((parameter) => !isInside(parameter, type)))];
}

/**
 * Whether `type` reads nothing that only the function or block around it knows, apart from type parameters and the types in `movable`.
 * @param checker looks up what a name means
 * @param type a type the rule reports
 * @param movable the types that move with it
 */
export function canStandAlone(checker: ts.TypeChecker, type: ReportedType, movable: ReadonlySet<ts.Node>): boolean {
  if (!isNamedType(type) && readsThis(type)) return false;
  return declarationsRead(checker, type).every((declaration) => {
    if (isInside(declaration, type) || movable.has(declaration)) return true;
    if (ts.isTypeParameterDeclaration(declaration)) return isWrittenInList(declaration);
    return declaration.getSourceFile() !== type.getSourceFile() || isTopLevel(declaration);
  });
}

/**
 * Whether `parameter` is in a list `<…>`, so a type can have it too. That of a mapped type or an `infer` is not.
 * @param parameter the type parameter
 */
function isWrittenInList(parameter: ts.TypeParameterDeclaration): boolean {
  const { parent } = parameter;
  return isNamedType(parent) || ts.isFunctionLike(parent) || ts.isClassLike(parent);
}

function declarationsRead(checker: ts.TypeChecker, type: ReportedType): ts.Declaration[] {
  const read: ts.Declaration[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isIdentifier(node)) read.push(...(checker.getSymbolAtLocation(node)?.declarations ?? []));
    ts.forEachChild(node, visit);
  };
  visit(type);
  return read;
}

function isInside(node: ts.Node, outer: ts.Node): boolean {
  return ts.findAncestor(node, (each) => each === outer) !== undefined;
}

function readsThis(node: ts.Node): boolean {
  return node.kind === ts.SyntaxKind.ThisType || ts.forEachChild(node, readsThis) === true;
}

/** Whether `declaration` stands outside every function, class and namespace, so another file could import it. */
function isTopLevel(declaration: ts.Node): boolean {
  return ts.findAncestor(declaration.parent, (each) => ts.isFunctionLike(each) || ts.isBlock(each) || ts.isModuleBlock(each)) === undefined;
}
