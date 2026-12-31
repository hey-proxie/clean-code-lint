/** Picks between the names the rule offers for one with two meanings, by the type of the value: `dir` that holds text is a `directory`. */
import ts from "typescript";

import type { ReportedName } from "./index.types.ts";

/** The type a value has when a name with that ending is right for it. */
const TYPE_FOR_ENDING: ReadonlyArray<readonly [RegExp, RegExp]> = [
  [/error_?$/i, /Error$|Exception$/],
  [/event_?$/i, /Event$/],
  [/response$/i, /Response$|IncomingMessage$/],
  [/request$/i, /Request$|IncomingMessage$/],
];

/**
 * The one name that is right for a value, or `undefined` when its type does not say.
 * @param checker looks up the type
 * @param reported the name, and those the rule offers
 */
export function chosenName(checker: ts.TypeChecker, reported: ReportedName): string | undefined {
  const { name, choices } = reported;
  if (choices.length === 1) return choices[0];
  if (isCaught(name)) return choices.find((choice) => /error_?$/i.test(choice));
  const type = checker.getTypeAtLocation(name);
  return directoryName(type, choices) ?? choices.find((choice) => isNamedLike(choice, typeName(checker, type)));
}

/**
 * Whether `name` is what a `catch` or a `.catch(…)` gives.
 * @param name a name where it is declared
 */
function isCaught(name: ts.Identifier): boolean {
  if (ts.isVariableDeclaration(name.parent) && ts.isCatchClause(name.parent.parent)) return true;
  if (!ts.isParameter(name.parent) || name.parent.parent.parameters[0] !== name.parent) return false;
  const call = name.parent.parent.parent;
  return ts.isCallExpression(call) && ts.isPropertyAccessExpression(call.expression) && call.expression.name.text === "catch";
}

/**
 * The name with `directory` in it, for a text or a function that gives one. A choice of fixed texts can be a direction.
 * @param type the type of the value
 * @param choices the names the rule offers
 */
function directoryName(type: ts.Type, choices: readonly string[]): string | undefined {
  const values = [type, ...type.getCallSignatures().map((signature) => signature.getReturnType())];
  const isText = values.some((value) => value.getNonNullableType().flags & ts.TypeFlags.String);
  return isText ? choices.find((choice) => /directory/i.test(choice)) : undefined;
}

function isNamedLike(choice: string, type: string): boolean {
  return TYPE_FOR_ENDING.some(([ending, ofType]) => ending.test(choice) && ofType.test(type));
}

function typeName(checker: ts.TypeChecker, type: ts.Type): string {
  const value = type.getNonNullableType();
  const symbol = value.aliasSymbol ?? value.getSymbol();
  return symbol ? checker.symbolToString(symbol) : "";
}
