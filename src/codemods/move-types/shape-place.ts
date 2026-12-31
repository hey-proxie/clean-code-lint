/** Finds what a shape belongs to: the function and parameter, the variable or the property it describes. */
import ts from "typescript";

import type { ShapePlace } from "./shape-place.types.ts";

const LIST_TYPES: ReadonlySet<string> = new Set(["Array", "ReadonlyArray", "Set", "ReadonlySet", "Map", "ReadonlyMap", "Record", "Iterable"]);

export function shapePlace(shape: ts.TypeNode): ShapePlace {
  let holder: ts.Node = shape.parent;
  let isElement = false;
  while (isTypeAround(holder)) {
    isElement ||= isList(holder);
    holder = holder.parent;
  }
  const place = placeIn(holder);
  return isElement && place.role !== undefined ? { ...place, role: singular(place.role) } : place;
}

/** Whether `node` is a type that has the shape as a part, such as a union, an array or a `Promise`. */
function isTypeAround(node: ts.Node): boolean {
  return (ts.isTypeNode(node) && !ts.isExpressionWithTypeArguments(node)) || ts.isNamedTupleMember(node);
}

function isList(node: ts.Node): boolean {
  if (ts.isArrayTypeNode(node)) return true;
  return ts.isTypeReferenceNode(node) && ts.isIdentifier(node.typeName) && LIST_TYPES.has(node.typeName.text);
}

function placeIn(holder: ts.Node): ShapePlace {
  if (ts.isParameter(holder)) return parameterPlace(holder);
  if (ts.isFunctionLike(holder)) return { owner: functionName(holder), role: "Result" };
  if (ts.isVariableDeclaration(holder) || ts.isPropertyDeclaration(holder)) return { role: nameText(holder.name) };
  if (ts.isAsExpression(holder) || ts.isSatisfiesExpression(holder)) return valuePlace(holder);
  if (ts.isNewExpression(holder) || ts.isCallExpression(holder)) return itemPlace(holder);
  return {};
}

function parameterPlace(parameter: ts.ParameterDeclaration): ShapePlace {
  return { owner: functionName(parameter.parent), role: nameText(parameter.name) ?? "Options" };
}

/** The place of one item of the list or map `call` makes. */
function itemPlace(call: ts.Expression): ShapePlace {
  const { role } = valuePlace(call);
  return role === undefined ? {} : { role: singular(role) };
}

/** What the value of `expression` is given to: a variable, a property or a function's result. */
function valuePlace(expression: ts.Expression): ShapePlace {
  let value: ts.Node = expression;
  while (ts.isParenthesizedExpression(value.parent) || ts.isAwaitExpression(value.parent) || ts.isNonNullExpression(value.parent)) value = value.parent;
  const { parent } = value;
  if (ts.isVariableDeclaration(parent) || ts.isPropertyAssignment(parent) || ts.isPropertyDeclaration(parent)) return { role: nameText(parent.name) };
  if (ts.isArrowFunction(parent)) return { owner: functionName(parent), role: "Result" };
  if (ts.isReturnStatement(parent)) return { owner: enclosingFunctionName(parent), role: "Result" };
  return {};
}

function enclosingFunctionName(node: ts.Node): string | undefined {
  const around = ts.findAncestor(node, (each) => ts.isFunctionLike(each));
  return around && functionName(around as ts.SignatureDeclaration);
}

/** The name `declaration` is called by: its own, or that of the variable or property that holds it. */
function functionName(declaration: ts.Node): string | undefined {
  if (ts.isConstructorDeclaration(declaration)) return declaration.parent.name?.text;
  const { name } = declaration as ts.NamedDeclaration;
  if (name) return nameText(name);
  const { parent } = declaration;
  return ts.isVariableDeclaration(parent) || ts.isPropertyAssignment(parent) || ts.isPropertyDeclaration(parent) ? nameText(parent.name) : undefined;
}

function nameText(name: ts.Node): string | undefined {
  return ts.isIdentifier(name) || ts.isPrivateIdentifier(name) ? name.text.replace(/^[#_$]+/, "") : undefined;
}

function singular(name: string): string {
  if (name.endsWith("ies")) return `${name.slice(0, -"ies".length)}y`;
  return /[^s]s$/.test(name) ? name.slice(0, -1) : name;
}
