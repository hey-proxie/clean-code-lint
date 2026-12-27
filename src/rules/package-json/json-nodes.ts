/** Reads the objects of a JSON file parsed by `jsonc-eslint-parser`, the parser the `package-json` config uses. */
import type { JsonProgram, JsonProperty, JsonValue } from "./json-nodes.types.ts";

/** The value `program` holds: for a `package.json`, its one object. */
export function rootOf(program: JsonProgram): JsonValue | undefined {
  return program.body[0]?.expression;
}

/** The property `name` of `object`, the last one when it is written twice, as `JSON.parse` reads it. */
export function propertyOf(object: JsonValue | undefined, name: string): JsonProperty | undefined {
  const properties = object?.properties ?? [];
  let found: JsonProperty | undefined;
  for (const property of properties) if (keyOf(property) === name) found = property;
  return found;
}

export function keyOf(property: JsonProperty): string {
  return String(property.key.value ?? property.key.name);
}
