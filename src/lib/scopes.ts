/**
 * Reading the scope analysis both linters share (typescript-eslint's scope manager, under ESLint and under Oxlint), for the
 * naming rules of chapter 4: the bindings a file declares, where each is visible, and whether a name is free there.
 */
import type { SourceCode } from "eslint";

import { asTs } from "./ast.ts";
import type { Node } from "./ast.types.ts";
import type { ScopeT, VariableT } from "./scopes.types.ts";

/**
 * The bindings the file of `sourceCode` declares: every variable with a declaration. The global scope's implicit and
 * library variables (ESLint's parser adds the `lib` names, Oxlint adds none) have no declaration, so both linters see the same list.
 */
export function declaredVariables(sourceCode: SourceCode): VariableT[] {
  return allScopes(sourceCode).flatMap((scope) => scope.variables.filter((variable) => variable.defs.length > 0));
}

/** Every scope of the file, from the scope manager both linters expose on `sourceCode`. */
export function allScopes(sourceCode: SourceCode): ScopeT[] {
  return sourceCode.scopeManager?.scopes ?? [];
}

/** The variable `name` resolves to from `scope`, looking outward, or `null` for an undeclared (global) name. */
export function lookUp(scope: ScopeT, name: string): VariableT | null {
  for (const current of scopeAndAncestors(scope)) {
    const variable = current.set.get(name);
    if (variable && variable.defs.length > 0) return variable;
  }
  return null;
}

/** `scope` and every scope it is nested in, up to the global scope. */
export function scopeAndAncestors(scope: ScopeT): ScopeT[] {
  const result: ScopeT[] = [];
  for (let current: ScopeT | null = scope; current; current = current.upper) result.push(current);
  return result;
}

/**
 * The names of the ECMAScript global objects and of TypeScript's global utility types. A rename never takes one of these:
 * it would shadow the global for the code it is visible in. Listed here rather than read from the scope manager, because
 * ESLint's parser declares the `lib` globals and Oxlint's declares none, and a rule must decide the same way under both.
 */
export const STANDARD_GLOBALS: ReadonlySet<string> = new Set([
  "AggregateError", "Array", "ArrayBuffer", "Atomics", "BigInt", "BigInt64Array", "BigUint64Array", "Boolean", "DataView",
  "Date", "decodeURI", "decodeURIComponent", "encodeURI", "encodeURIComponent", "Error", "escape", "eval", "EvalError",
  "FinalizationRegistry", "Float16Array", "Float32Array", "Float64Array", "Function", "globalThis", "Infinity", "Int8Array",
  "Int16Array", "Int32Array", "Intl", "isFinite", "isNaN", "Iterator", "JSON", "Map", "Math", "NaN", "Number", "Object",
  "parseFloat", "parseInt", "Promise", "Proxy", "RangeError", "ReferenceError", "Reflect", "RegExp", "Set",
  "SharedArrayBuffer", "String", "Symbol", "SyntaxError", "TypeError", "Uint8Array", "Uint8ClampedArray", "Uint16Array",
  "Uint32Array", "undefined", "unescape", "URIError", "WeakMap", "WeakRef", "WeakSet", "arguments",
  "Awaited", "Partial", "Required", "Readonly", "Record", "Pick", "Omit", "Exclude", "Extract", "NonNullable", "Parameters",
  "ConstructorParameters", "ReturnType", "InstanceType", "ThisParameterType", "OmitThisParameter", "ThisType", "Uppercase",
  "Lowercase", "Capitalize", "Uncapitalize", "NoInfer", "PropertyKey", "PropertyDescriptor", "PromiseLike", "ArrayLike",
  "Iterable", "IterableIterator", "AsyncIterable", "AsyncIterator", "AsyncIterableIterator", "Generator", "AsyncGenerator",
  "ReadonlyArray", "ReadonlyMap", "ReadonlySet", "TemplateStringsArray", "Disposable", "AsyncDisposable", "CallableFunction",
  "NewableFunction", "IArguments", "TypedPropertyDescriptor", "ClassDecorator", "MethodDecorator", "PropertyDecorator",
  "ParameterDecorator",
]);

/**
 * Whether `name` is free for a binding that lives in `scope`: no declaration of it in `scope`, in a scope around it or in
 * a scope inside it, no reference to it (resolved or not) from `scope` or a scope inside it, and not a standard global.
 */
export function isNameFree(scope: ScopeT, name: string): boolean {
  if (STANDARD_GLOBALS.has(name)) return false;
  const isDeclaredAround = scopeAndAncestors(scope).some((current) => current.set.get(name)?.defs.length);
  if (isDeclaredAround) return false;
  return scopeAndDescendants(scope).every((current) => !(current.set.get(name)?.defs.length || current.references.some((reference) => reference.identifier.name === name)));
}

/** `scope` and every scope nested in it. */
export function scopeAndDescendants(scope: ScopeT): ScopeT[] {
  const result: ScopeT[] = [];
  const pending = [scope];
  for (let next = pending.pop(); next; next = pending.pop()) {
    result.push(next);
    pending.push(...next.childScopes);
  }
  return result;
}

/** Whether code in `scope` or a scope inside it calls `eval`, which can read any binding by its name. */
export function usesEval(scope: ScopeT): boolean {
  return scopeAndDescendants(scope).some((current) => current.references.some((reference) => reference.identifier.name === "eval"));
}

/** The identifier nodes of `variable`: its declarations and its references. */
export function variableIdentifiers(variable: VariableT): Node[] {
  return [...variable.defs.map((definition) => asTs(definition.name)), ...variable.references.map((reference) => asTs(reference.identifier))];
}
