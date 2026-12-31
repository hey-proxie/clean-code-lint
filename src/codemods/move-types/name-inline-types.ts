/** Gives each shape written where it is used a name, and puts its definition at the end of the file, from where it can move. */
import ts from "typescript";

import type { ParsedFile, TextEdit } from "../index.types.ts";
import type { ReportedType, TypeEdits } from "./index.types.ts";
import type { NamedShape } from "./name-inline-types.types.ts";
import { isNamedType } from "./node-kinds.ts";
import { shapeName,sharedShapeName } from "./shape-name.ts";
import { shapePlace } from "./shape-place.ts";
import type { IsTaken, PlacedShape } from "./shape-place.types.ts";
import { canStandAlone, outerTypeParameters } from "./type-references.ts";

/**
 * The edits that name the inline shapes among `reported`, and the new definitions.
 * @param parsed the file they are in
 * @param reported the types the rule reports
 * @param typesText the text of the types file they go to, and of the files that share it, whose names are taken
 */
export function nameInlineTypes(parsed: ParsedFile, reported: readonly ReportedType[], typesText: string): TypeEdits {
  const movable = new Set<ts.Node>(reported.filter((type) => isNamedType(type)));
  const shapes = reported.filter((type): type is ts.TypeNode => !isNamedType(type)).filter((type) => canStandAlone(parsed.checker, type, movable));
  const named = new ShapeNames(parsed, typesText).name(sameShapes(parsed, shapes));
  const definitions = new Map(named.map((each) => [each.name, definition(parsed, each)]));
  return { edits: named.map((each) => useOfName(parsed, each)), declarations: definitions.values().toArray() };
}

/**
 * `shapes` in groups that are written the same way. A shape that reads a type parameter is in a group of its own.
 * @param parsed the file they are in
 */
function sameShapes(parsed: ParsedFile, shapes: readonly ts.TypeNode[]): PlacedShape[][] {
  const groups = Map.groupBy(shapes, (shape) => (outerTypeParameters(parsed.checker, shape).length > 0 ? shape : textOf(parsed, shape).replaceAll(/[\s;,]+/g, " ")));
  return groups.values().map((group) => group.map((shape) => ({ shape, place: shapePlace(shape) }))).toArray();
}

/** The names the shapes of one file get, no two the same. */
class ShapeNames {
  readonly #parsed: ParsedFile;
  readonly #texts: string;
  readonly #given = new Set<string>();

  readonly #isTaken: IsTaken = (name) => this.#given.has(name) || new RegExp(String.raw`\b${name}\b`).test(this.#texts) || isGlobal(this.#parsed.checker, name);

  /**
   * Starts with no name given.
   * @param parsed the file
   * @param typesText the text of its types file
   */
  constructor(parsed: ParsedFile, typesText: string) {
    this.#parsed = parsed;
    this.#texts = parsed.source.text + typesText;
  }

  /**
   * Names each shape that a name can be found for.
   * @param groups the shapes, with those that are the same together
   */
  name(groups: readonly PlacedShape[][]): NamedShape[] {
    return groups.flatMap((group) => {
      const shared = group.length > 1 ? this.#give(sharedShapeName(group, this.#isTaken)) : undefined;
      return group.flatMap((placed) => this.#named(placed, shared ?? this.#give(shapeName(placed, this.#isTaken))));
    });
  }

  #give(name: string | undefined): string | undefined {
    if (name !== undefined) this.#given.add(name);
    return name;
  }

  #named({ shape }: PlacedShape, name: string | undefined): NamedShape[] {
    return name === undefined ? [] : [{ name, shape, parameters: outerTypeParameters(this.#parsed.checker, shape) }];
  }
}

function isGlobal(checker: ts.TypeChecker, name: string): boolean {
  return checker.resolveName(name, undefined, ts.SymbolFlags.Type | ts.SymbolFlags.Value, false) !== undefined;
}

function useOfName(parsed: ParsedFile, { name, shape, parameters }: NamedShape): TextEdit {
  const place = ts.isParenthesizedTypeNode(shape.parent) ? shape.parent : shape;
  const names = parameters.map((parameter) => parameter.name.text);
  return { start: place.getStart(parsed.source), end: place.end, text: `${name}${parameterList(names)}` };
}

function definition(parsed: ParsedFile, { name, shape, parameters }: NamedShape): string {
  const withoutDefaults = parameters.map((parameter) => textOf(parsed, parameter).replace(/\s*=(?!>)[^=].*$/s, ""));
  return `type ${name}${parameterList(withoutDefaults)} = ${textOf(parsed, shape)};`;
}

function parameterList(parameters: readonly string[]): string {
  return parameters.length === 0 ? "" : `<${parameters.join(", ")}>`;
}

function textOf(parsed: ParsedFile, node: ts.Node): string {
  return node.getText(parsed.source);
}
