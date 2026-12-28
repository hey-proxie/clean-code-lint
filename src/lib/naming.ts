/**
 * Helpers for the naming rules of chapter 4 (NAM-02, NAM-04, NAM-08 to NAM-12): the names that can be written, how
 * a binding is declared and exported, and renaming one. Where a binding is visible is in `scopes.ts`.
 */
import type { Rule } from "eslint";

import { isFunction, type TSESTree } from "./ast.ts";
import type { FunctionNode, Node } from "./ast.types.ts";
import { unwrapTs } from "./classes.ts";
import type { KeyForm } from "./classes.types.ts";
import type { Declarable, Rename } from "./naming.types.ts";

const RESERVED = new Set([
  "break", "case", "catch", "class", "const", "continue", "debugger", "default", "delete", "do", "else", "enum", "export",
  "extends", "false", "finally", "for", "function", "if", "import", "in", "instanceof", "new", "null", "return", "super",
  "switch", "this", "throw", "true", "try", "typeof", "var", "void", "while", "with", "yield", "let", "static", "implements",
  "interface", "package", "private", "protected", "public", "await", "arguments", "eval", "async", "of", "type",
  "any", "unknown", "never", "object", "string", "number", "boolean", "symbol", "bigint",
]);

/** Whether `name` can be written as a binding name in strict TypeScript code. */
export function isBindableName(name: string): boolean {
  return /^[A-Za-z_$][\w$]*$/.test(name) && !RESERVED.has(name);
}

/**
 * Lowercases the first word of a name the way camel case writes it: `Name` gives `name`, `URL` gives `url`, `URLPath`
 * gives `urlPath` and `HTTP2Server` gives `http2Server`.
 */
export function lowerFirstWord(name: string): string {
  const capitals = /^[A-Z]+/.exec(name)?.[0] ?? "";
  if (capitals.length <= 1) return name.charAt(0).toLowerCase() + name.slice(1);
  const isNextLower = /^[a-z]/.test(name.slice(capitals.length));
  const lowered = isNextLower ? capitals.slice(0, -1) : capitals;
  return lowered.toLowerCase() + name.slice(lowered.length);
}

/** Whether binding `identifier` takes the name of an anonymous function or class assigned to it right there. */
export function receivesNamedFunction(identifier: Node): boolean {
  const parent = identifier.parent;
  if (parent?.type === "VariableDeclarator" && parent.id === identifier) return isAnonymousFunctionOrClass(parent.init);
  if (isAssignmentTo(parent, identifier)) return isAnonymousFunctionOrClass(parent.right);
  return false;
}

/** Whether `parent` assigns to `identifier`: an assignment, or a default value in a pattern. */
function isAssignmentTo(parent: Node | undefined, identifier: Node): parent is TSESTree.AssignmentExpression | TSESTree.AssignmentPattern {
  if (parent?.type !== "AssignmentExpression" && parent?.type !== "AssignmentPattern") return false;
  return parent.left === identifier;
}

/**
 * Whether `node` is an anonymous function or class, which takes the name of the binding it is assigned to (named
 * evaluation): renaming that binding would change the value's `name` property.
 */
export function isAnonymousFunctionOrClass(node: Node | null): boolean {
  const value = unwrapTypeScript(node);
  if (!value) return false;
  if (value.type === "ArrowFunctionExpression") return true;
  return (value.type === "FunctionExpression" || value.type === "ClassExpression") && !value.id;
}

/** Removes the TypeScript wrappers (`as`, `satisfies`, `!`, `<T>x`) around `node` that leave the run-time value unchanged. */
export function unwrapTypeScript(node: Node | null): Node | null {
  return node ? unwrapTs(node) : null;
}

/** Whether `identifier` is written as a shorthand property (`{ m_count }`) in an object literal or a destructuring pattern. */
export function isShorthand(identifier: Node): boolean {
  let child: Node = identifier;
  let parent = identifier.parent;
  if (parent?.type === "AssignmentPattern" && parent.left === child) {
    child = parent;
    parent = parent.parent;
  }
  return parent?.type === "Property" && parent.shorthand && parent.value === child;
}

/** Whether `node` is inside an ambient context: a `declare` declaration, a `declare module`, `declare global` or a `filename` ending in `.d.ts`. */
export function isAmbient(node: Node, filename: string): boolean {
  if (/\.d\.[cm]?ts$/.test(filename)) return true;
  for (let current: Node | undefined = node; current; current = current.parent) {
    if ((current as Declarable).declare === true) return true;
    if (current.type === "TSModuleDeclaration" && current.kind === "global") return true;
  }
  return false;
}

/** The shared module test (see `isModule`), under the name the naming rules use. */
export { isModule as isEsModuleFile } from "./ast.ts";

/** Whether `identifier` is the name in an `import` or `export` specifier, `export default`, `export =` or `import x =`. */
export function isInImportOrExport(identifier: Node): boolean {
  const parent = identifier.parent;
  if (!parent) return false;
  if (/^(Import|Export)(Default|Namespace)?Specifier$/.test(parent.type)) return true;
  return parent.type === "ExportDefaultDeclaration" || parent.type === "TSExportAssignment" || parent.type === "TSImportEqualsDeclaration";
}

/** Whether the declaration of binding `identifier` is exported with it (`export const m_x = 1`, `export interface IShape {}`). */
export function isExportedDeclaration(identifier: Node): boolean {
  for (let current: Node | undefined = identifier.parent; current; current = current.parent) {
    if (current.type === "ExportNamedDeclaration" || current.type === "ExportDefaultDeclaration") return true;
    if (isLocalScopeBoundary(current)) return false;
  }
  return false;
}

const LOCAL_BLOCK_TYPES: ReadonlySet<string> = new Set(["BlockStatement", "ClassBody", "TSModuleBlock"]);

/** Whether a declaration inside `node` is local to it, so no `export` further out exports it: a function body or a block. */
function isLocalScopeBoundary(node: Node): boolean {
  return isFunction(node) || LOCAL_BLOCK_TYPES.has(node.type);
}

/** Replaces the name `from` with `to` at each of `identifiers`, once per position, through `fixer`. */
export function renameAll(fixer: Rule.RuleFixer, identifiers: Node[], { from, to }: Rename): Rule.Fix[] {
  return firstAtEachPosition(identifiers).map((identifier) => fixer.replaceTextRange(nameRange(identifier, from), to));
}

/** `identifiers` without the later ones that start where an earlier one does. */
function firstAtEachPosition(identifiers: Node[]): Node[] {
  return identifiers.filter((identifier, index) => identifiers.findIndex((other) => other.range[0] === identifier.range[0]) === index);
}

/** The text range of the `name` of `identifier` alone, without the type annotation typescript-eslint includes in its range. */
export function nameRange(identifier: Node, name: string): [number, number] {
  const start = identifier.range[0];
  return [start, start + name.length];
}

/** The name the function `node` is known by, including a `#private` method's name and a key written as a string. */
export function predicateCandidateName(node: FunctionNode): string | null {
  const parent = node.parent;
  if (parent?.type === "MethodDefinition" || parent?.type === "PropertyDefinition" || parent?.type === "Property") return keyName(parent.key, { computed: parent.computed });
  if (node.id) return node.id.name;
  if (parent?.type === "VariableDeclarator" && parent.id.type === "Identifier") return parent.id.name;
  if (parent?.type === "AssignmentExpression" && parent.left.type === "Identifier") return parent.left.name;
  return null;
}

/** The name `key` spells, when it is not `computed`: an identifier, a `#private` name or a string. */
export function keyName(key: Node, { computed }: KeyForm): string | null {
  if (computed) return null;
  if (key.type === "PrivateIdentifier" || key.type === "Identifier") return key.name;
  return key.type === "Literal" && typeof key.value === "string" ? key.value : null;
}

/** The number of lines `node` spans. */
export function lineSpan(node: Node): number {
  return node.loc.end.line - node.loc.start.line + 1;
}
