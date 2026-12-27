import { definePackageJsonRule } from "../../lib/define-rule.ts";
import { keyOf } from "./json-nodes.ts";
import type { JsonProperty, JsonValue } from "./json-nodes.types.ts";

const START_OF_FILE = { line: 1, column: 0 };

export default definePackageJsonRule({
  name: "package-json-strict-json",
  type: "problem",
  description: "`package.json` is strict JSON, with no comment, no trailing comma and no key written twice.",
  why: "npm and Node read this file as strict JSON: they refuse it when it is not, and when a key is written twice they drop the first value without a word.",
  source: { entry: "PKG-02", title: "RFC 8259", section: "§ 4 Objects" },
  messages: {
    broken: {
      problem: "This `package.json` is not valid JSON: {{reason}}.",
      refactor: "remove what JSON does not allow, such as a comment or a comma after the last item.",
    },
    duplicate: {
      problem: 'The key "{{key}}" is written twice in this object, and only the last value counts.',
      refactor: "keep the value that is meant, and delete the other.",
    },
  },
  create: (context) => ({
    Program() {
      const reason = syntaxErrorIn(context.sourceCode.text);
      if (reason !== null) context.report({ loc: START_OF_FILE, messageId: "broken", data: { reason } });
    },
    JSONObjectExpression(node: JsonValue) {
      const repeated = repeatedIn(node.properties ?? []);
      for (const property of repeated) {
        context.report({ loc: property.key.loc, messageId: "duplicate", data: { key: keyOf(property) } });
      }
    },
  }),
});

/** Why `text` is not strict JSON, or null when it is. */
function syntaxErrorIn(text: string): string | null {
  try {
    JSON.parse(text);
    return null;
  } catch (error) {
    if (error instanceof SyntaxError) return error.message.replaceAll(/\s+/g, " ");
    throw error;
  }
}

/** The `properties` whose key an earlier one already has. */
function repeatedIn(properties: JsonProperty[]): JsonProperty[] {
  const keys = properties.map(keyOf);
  return properties.filter((property, index) => keys.indexOf(keyOf(property)) !== index);
}
