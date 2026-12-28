/** `eslint-plugin-package-json`'s `order-properties`, which on its own stops ESLint at a `package.json` that is not valid JSON. */
import type { ESLint, Rule } from "eslint";

/** The rule's own prefix in the config. A project may load the whole plugin as `package-json` too, and ESLint refuses two plugins under one name. */
export const ORDER_PREFIX = "package-json-order";

/** A plugin with only the `order-properties` of `peer`, which leaves a file that is not valid JSON to `package-json-strict-json`. */
export function orderPlugin(peer: ESLint.Plugin): ESLint.Plugin {
  const rule = peer.rules?.["order-properties"] as Rule.RuleModule;
  const create = (context: Rule.RuleContext) => (isJson(context.sourceCode.text) ? rule.create(context) : {});
  return { rules: { "order-properties": { ...rule, create } } };
}

/** Whether `text` is valid JSON. */
function isJson(text: string): boolean {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}
