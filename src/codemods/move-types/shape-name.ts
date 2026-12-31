/** Gives a shape a name that says what it is for: `AcceptanceReportDeps`, `AcceptanceReportResult`, or `WithVersion` for one that only says which property is there. */
import ts from "typescript";

import type { IsTaken, PlacedShape } from "./shape-place.types.ts";

const MOST_KEYS_IN_NAME = 2;

/**
 * The first name for a shape that `isTaken` does not refuse, or `undefined` when each is taken.
 * @param placed the shape and its place
 * @param isTaken whether the file or its types file has a name already
 */
export function shapeName(placed: PlacedShape, isTaken: IsTaken): string | undefined {
  const { shape, place } = placed;
  const role = pascal(place.role ?? "");
  const owner = pascal(place.owner ?? "");
  const names = role === "Result" && !owner ? [] : [owner.endsWith(role) ? owner : owner + role];
  const candidates = [...names, nameFromKeys(shape), ...names.map((name) => `${name}Shape`)];
  return candidates.find((name) => /^[A-Z]\w+$/.test(name) && !isTaken(name));
}

/**
 * The name for a shape that stands in many places of a file: after the value it always describes, or after its properties.
 * @param placed the shape in each of its places
 * @param isTaken whether the file or its types file has a name already
 */
export function sharedShapeName(placed: readonly PlacedShape[], isTaken: IsTaken): string | undefined {
  const roles = new Set(placed.map(({ place }) => place.role));
  const [role] = roles;
  const isNamedByRole = roles.size === 1 && role !== "Result" && role !== "Options";
  const candidates = [isNamedByRole ? pascal(role ?? "") : "", nameFromKeys(placed[0].shape)];
  return candidates.find((name) => name.length > 1 && !isTaken(name));
}

/**
 * `WithIdName` for `{ id: string; name: string; … }`, and nothing for a function.
 * @param shape the type as it is written
 */
function nameFromKeys(shape: ts.TypeNode): string {
  if (!ts.isTypeLiteralNode(shape)) return "";
  const keys = shape.members.map(({ name }) => (name && ts.isIdentifier(name) ? pascal(name.text) : "")).filter(Boolean);
  return keys.length === 0 ? "" : `With${keys.slice(0, MOST_KEYS_IN_NAME).join("")}`;
}

function pascal(name: string): string {
  const words = name.includes("_") || /^[A-Z\d]+$/.test(name) ? name.toLowerCase().split("_") : [name];
  return words.map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join("");
}
