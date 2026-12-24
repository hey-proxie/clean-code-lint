import type { AST } from "eslint";

/** What every node of a parsed JSON file has. */
export interface JsonNode {
  loc: AST.SourceLocation;
  range: AST.Range;
}

/** A value in a JSON file, as `jsonc-eslint-parser` parses it. Only an object has `properties`, and only a literal a `value`. */
export interface JsonValue extends JsonNode {
  properties?: JsonProperty[];
  value?: unknown;
}

/** The key of a property: a literal, or an identifier where the quotes are missing. */
export interface JsonKey extends JsonNode {
  value?: unknown;
  name?: string;
}

/** One `"key": value` of a JSON object. */
export interface JsonProperty {
  key: JsonKey;
  value: JsonValue;
}

/** The statement of a parsed JSON file that holds its value. */
export interface JsonStatement {
  expression?: JsonValue;
}

/** The root of a parsed JSON file. */
export interface JsonProgram {
  body: JsonStatement[];
}
