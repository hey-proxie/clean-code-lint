/**
 * The statements of a list as `stepdown-order` reads them: what each one declares, and which of them belong together because
 * they are the overload signatures of one function.
 */
import type { TSESTree } from "../../lib/ast.ts";
import type { Node } from "../../lib/ast.types.ts";
import type { StatementList, Unit } from "./stepdown-order.types.ts";

/** The statements directly in `container`. */
export function statementsOf(container: StatementList): readonly Node[] {
  return container.type === "SwitchCase" ? container.consequent : container.body;
}

/** A list's `statements` as units: overload signatures belong to the implementation after them. */
export function unitsOf(statements: readonly Node[]): Unit[] {
  const units: Unit[] = [];
  for (const index of statements.keys()) addUnit(units, statements, index);
  return units;
}

/** Adds to `units` the unit of the statement at `index` in `statements`, taking the overload signatures before it out of the unit before. */
function addUnit(units: Unit[], statements: readonly Node[], index: number): void {
  const start = unitStart(statements, index);
  units.splice(units.length - (index - start), index - start);
  units.push({ start, index });
}

/** Where the unit ending at `index` of `statements` starts: at its first overload signature when it is a function implementation. */
function unitStart(statements: readonly Node[], index: number): number {
  const name = declaredName(statements[index]);
  return name && unwrap(statements[index]).type === "FunctionDeclaration" ? overloadStart(statements, index, name) : index;
}

/** The declaration `statement` makes, with any `export` around it taken off. */
export function unwrap(statement: Node): Node {
  if (!isExport(statement)) return statement;
  return (statement.declaration as Node | null) ?? statement;
}

/** Whether `statement` is an `export` that may hold a declaration. */
function isExport(statement: Node): statement is TSESTree.ExportNamedDeclaration | TSESTree.ExportDefaultDeclaration {
  return statement.type === "ExportNamedDeclaration" || statement.type === "ExportDefaultDeclaration";
}

/** The name of the function, overload signature or class that `statement` declares, or `null` when it declares none of these. */
export function declaredName(statement: Node): string | null {
  const declaration = unwrap(statement);
  if (declaration.type === "FunctionDeclaration" || declaration.type === "TSDeclareFunction" || declaration.type === "ClassDeclaration") {
    return declaration.id?.name ?? null;
  }
  return null;
}

/** Where the overload signatures of `name` right above the implementation at `index` of `statements` start; they move with it. */
function overloadStart(statements: readonly Node[], index: number, name: string): number {
  let start = index;
  while (start > 0 && unwrap(statements[start - 1]).type === "TSDeclareFunction" && declaredName(statements[start - 1]) === name) start--;
  return start;
}
