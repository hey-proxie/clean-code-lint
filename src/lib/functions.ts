/**
 * Helpers for the function rules (FH-01, FH-07, FN-05, ONE-02, ONE-04): how a function is declared and exported,
 * and who can call it. Everything here reads the syntax tree and scope analysis only, so it works the same under
 * ESLint and Oxlint.
 */
import type { Scope, SourceCode } from "eslint";

import { hasUseStrictDirective, type TSESTree } from "./ast.ts";
import type { FunctionNode, Node } from "./ast.types.ts";

/** Whether `call` is a direct `eval(…)`, which can read the local scope and `arguments`, and call anything in scope by name. */
export function isDirectEval(call: TSESTree.CallExpression): boolean {
  return call.callee.type === "Identifier" && call.callee.name === "eval" && !call.optional;
}

/**
 * Whether `variable` has more than one declaration, not counting TypeScript overload signatures: a second function of the
 * same name, or a merged namespace. A call may then reach another declaration than the one a fix rewrites.
 */
export function hasOtherDeclarations(variable: Scope.Variable): boolean {
  return variable.defs.filter((definition) => (definition.node as Node).type !== "TSDeclareFunction").length > 1;
}

/** The class member or object property `functionNode` is the value of, if any. */
export function methodOf(functionNode: FunctionNode): TSESTree.MethodDefinition | TSESTree.TSAbstractMethodDefinition | TSESTree.Property | TSESTree.PropertyDefinition | null {
  const parent = functionNode.parent;
  if (parent?.type === "MethodDefinition" || parent?.type === "TSAbstractMethodDefinition") return parent;
  if (isPropertyValueOf(parent, functionNode)) return parent;
  return null;
}

/** Whether `functionNode` is the value of `parent`, an object property or a class field. */
function isPropertyValueOf(parent: Node | undefined, functionNode: FunctionNode): parent is TSESTree.Property | TSESTree.PropertyDefinition {
  if (parent?.type !== "Property" && parent?.type !== "PropertyDefinition") return false;
  return parent.value === functionNode;
}

/** The class `member` belongs to, if it is a class member. */
export function classOf(member: Node): TSESTree.ClassDeclaration | TSESTree.ClassExpression | null {
  const body = member.parent;
  if (body?.type !== "ClassBody") return null;
  return body.parent as TSESTree.ClassDeclaration | TSESTree.ClassExpression;
}

/**
 * Whether `functionNode` is exported, where it is declared or later by name (`export { f }`, `export default f`), looking up its
 * references through `sourceCode`.
 */
export function isExported(sourceCode: SourceCode, functionNode: FunctionNode): boolean {
  if (isExportedDeclaration(functionNode)) return true;
  const variable = nameVariable(sourceCode, functionNode);
  return (variable?.references ?? []).some((reference) => {
    const parent = (reference.identifier as Node).parent;
    return parent?.type === "ExportSpecifier" || parent?.type === "ExportDefaultDeclaration";
  });
}

/** Whether `functionNode` is exported where it is declared (`export function f`, `export const f`, `export default function`). */
export function isExportedDeclaration(functionNode: FunctionNode): boolean {
  const parent = declaringStatement(functionNode)?.parent;
  return parent?.type === "ExportNamedDeclaration" || parent?.type === "ExportDefaultDeclaration";
}

/** The statement that declares `functionNode`, a named function: the declaration itself, or the `const` declaration holding it. */
function declaringStatement(functionNode: FunctionNode): Node | null {
  if (functionNode.type === "FunctionDeclaration") return functionNode;
  return constDeclaratorOf(functionNode)?.parent ?? null;
}

/** The `const` declarator `functionNode` is the whole initializer of: `const f = () => …`. */
export function constDeclaratorOf(functionNode: FunctionNode): TSESTree.VariableDeclarator | null {
  const declarator = functionNode.parent;
  if (declarator?.type !== "VariableDeclarator" || declarator.init !== functionNode || declarator.id.type !== "Identifier") return null;
  const declaration = declarator.parent;
  return declaration?.type === "VariableDeclaration" && declaration.kind === "const" ? declarator : null;
}

/** The variable `functionNode` is called by, found through `sourceCode`: a function declaration's name, or the `const` it is assigned to. */
export function nameVariable(sourceCode: SourceCode, functionNode: FunctionNode): Scope.Variable | null {
  const declarator = constDeclaratorOf(functionNode);
  const declared = functionNode.type === "FunctionDeclaration" && functionNode.id ? sourceCode.getDeclaredVariables(functionNode as never) : (declarator ? sourceCode.getDeclaredVariables(declarator as never) : []);
  const name = functionNode.type === "FunctionDeclaration" ? functionNode.id?.name : (declarator?.id as TSESTree.Identifier | undefined)?.name;
  return declared.find((variable) => variable.name === name) ?? null;
}

/**
 * The variable the own name of `functionNode`, a named function expression, binds inside it (`function g() {}` in
 * `const f = function g() {}`), found through `sourceCode`.
 */
export function ownNameVariable(sourceCode: SourceCode, functionNode: FunctionNode): Scope.Variable | null {
  if (functionNode.type !== "FunctionExpression" || !functionNode.id) return null;
  const name = functionNode.id.name;
  return sourceCode.getDeclaredVariables(functionNode as never).find((variable) => variable.name === name) ?? null;
}

/** The TypeScript overload signatures (`function f(a: string): void;`) declared next to `functionNode`, a function declaration. */
export function overloadSignatures(functionNode: FunctionNode): TSESTree.TSDeclareFunction[] {
  if (functionNode.type !== "FunctionDeclaration" || !functionNode.id) return [];
  const name = functionNode.id.name;
  const statement: Node = functionNode.parent?.type === "ExportNamedDeclaration" || functionNode.parent?.type === "ExportDefaultDeclaration" ? functionNode.parent : functionNode;
  const container = statement.parent;
  const siblings: Node[] = container?.type === "Program" || container?.type === "BlockStatement" || container?.type === "TSModuleBlock" ? container.body : [];
  return siblings
    .map((sibling) => (sibling.type === "ExportNamedDeclaration" || sibling.type === "ExportDefaultDeclaration" ? sibling.declaration : sibling))
    .filter((sibling): sibling is TSESTree.TSDeclareFunction => sibling?.type === "TSDeclareFunction" && sibling.id?.name === name);
}

/** The call `identifier`, a reference, is the callee of (`f(…)` or `f?.(…)`), or `null` when it is used any other way. */
export function directCall(identifier: Node): TSESTree.CallExpression | null {
  const parent = identifier.parent;
  return parent?.type === "CallExpression" && parent.callee === identifier ? parent : null;
}

/** Whether `call` passes a spread argument, which hides how many arguments it passes and where each one lands. */
export function hasSpread(call: TSESTree.CallExpression): boolean {
  return call.arguments.some((argument) => argument.type === "SpreadElement");
}

/** The variable `name` refers to when written at `node`, found by walking out through the scopes of `sourceCode`. */
export function resolveAt(sourceCode: SourceCode, node: Node, name: string): Scope.Variable | null {
  for (let scope: Scope.Scope | null = sourceCode.getScope(node as never); scope; scope = scope.upper) {
    const variable = scope.set.get(name);
    if (variable) return variable;
  }
  return null;
}

/** Whether the body of `functionNode` starts with a `"use strict"` directive, which a non-simple parameter list makes a syntax error. */
export function hasUseStrict(functionNode: FunctionNode): boolean {
  return functionNode.body.type === "BlockStatement" && hasUseStrictDirective(functionNode.body.body);
}

export { isFunction } from "./ast.ts";
export type { FunctionNode } from "./ast.types.ts";
