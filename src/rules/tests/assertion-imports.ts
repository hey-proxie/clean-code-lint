/** Finds the assertions a test file imports or requires, by module and by export, for `test-asserts`. */
import type { Scope, SourceCode } from "eslint";

import type { TSESTree } from "../../lib/ast.ts";

/** Modules whose every export is an assertion: `node:assert` and its forms, and chai. */
const ASSERTION_MODULES = new Set(["assert", "node:assert", "assert/strict", "node:assert/strict", "chai"]);

/** Modules that export assertions among other things, with the exports that are assertions. */
const ASSERTION_EXPORTS = new Map([
  ["vitest", new Set(["expect", "assert"])],
  ["@jest/globals", new Set(["expect"])],
]);

/**
 * The variables, at the top of `program`, that hold an assertion module or function, through `import` or `require`, as
 * `sourceCode` declares them.
 */
export function assertionBindings(sourceCode: SourceCode, program: TSESTree.Program): Set<Scope.Variable> {
  return new Set(
    program.body.flatMap((statement) => {
      if (statement.type === "ImportDeclaration") return importedAssertions(sourceCode, statement);
      if (statement.type === "VariableDeclaration") return requiredAssertions(sourceCode, statement);
      return [];
    }),
  );
}

function requiredAssertions(sourceCode: SourceCode, statement: TSESTree.VariableDeclaration): Scope.Variable[] {
  return statement.declarations.flatMap((declarator) => {
    const names = new Set(requiredAssertionNames(declarator.id, requiredModule(declarator.init)));
    return sourceCode.getDeclaredVariables(declarator as never).filter((variable) => names.has(variable.name));
  });
}

/** The module a `require("…")` call loads, or `null` when `node` is not one. */
function requiredModule(node: TSESTree.Expression | null): unknown {
  if (node?.type !== "CallExpression" || node.callee.type !== "Identifier" || node.callee.name !== "require") return null;
  const [argument] = node.arguments;
  return argument?.type === "Literal" ? argument.value : null;
}

/**
 * The local names that `id`, the target of a `require` of the module `source`, binds that are assertions: all of
 * `const a = require(m)`, or the matching keys of `const { k: a } = require(m)`.
 */
function requiredAssertionNames(id: TSESTree.Node, source: unknown): string[] {
  if (id.type === "Identifier") return isAssertionExport(source, null) ? [id.name] : [];
  if (id.type !== "ObjectPattern") return [];
  return id.properties.flatMap((property) => {
    if (property.type !== "Property" || property.computed || property.key.type !== "Identifier") return [];
    const local = property.value.type === "AssignmentPattern" ? property.value.left : property.value;
    return local.type === "Identifier" && isAssertionExport(source, property.key.name) ? local.name : [];
  });
}

/** Whether a binding imported from `source` under `imported` (`null` for a default or namespace import) is an assertion. */
function isAssertionExport(source: unknown, imported: string | null): boolean {
  if (typeof source !== "string") return false;
  if (ASSERTION_MODULES.has(source)) return true;
  return imported !== null && (ASSERTION_EXPORTS.get(source)?.has(imported) ?? false);
}

function importedAssertions(sourceCode: SourceCode, statement: TSESTree.ImportDeclaration): Scope.Variable[] {
  return statement.specifiers
    .filter((specifier) => isAssertionExport(statement.source.value, importedName(specifier)))
    .flatMap((specifier) => sourceCode.getDeclaredVariables(specifier as never));
}

function importedName(specifier: TSESTree.ImportClause): string | null {
  if (specifier.type !== "ImportSpecifier") return null;
  return specifier.imported.type === "Identifier" ? specifier.imported.name : specifier.imported.value;
}
