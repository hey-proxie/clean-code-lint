import type { Rule } from "eslint";

import { definePackageJsonRule } from "../../lib/define-rule.ts";
import { oldestVersionIn } from "../../lib/node-version.ts";
import { propertyOf, rootOf } from "./json-nodes.ts";
import type { JsonProgram, JsonProperty } from "./json-nodes.types.ts";

const START_OF_FILE = { line: 1, column: 0 };
/** The oldest version of a range with no lower end, such as `*` or `<26`. */
const NO_OLDEST_VERSION = "0.0.0";

export default definePackageJsonRule({
  name: "package-json-node-version",
  type: "problem",
  description: "`package.json` says which Node versions the code runs on, as a range in `engines.node` that names the oldest one.",
  why: "Without it, nobody can tell which language features the code may use, and it fails only when it runs on a Node that is too old.",
  source: { entry: "PKG-01", title: "npm Docs", section: "package.json § engines" },
  messages: {
    missing: {
      problem: "This `package.json` does not say which Node versions the code runs on.",
      refactor: 'add `"engines": { "node": ">=24" }`, with the oldest version the code is tested on.',
    },
    invalid: {
      problem: "`engines.node` is not a version range: {{value}}.",
      refactor: 'write a range, such as `">=24"` or `"^22.18 || >=24"`.',
    },
    unbounded: {
      problem: "`engines.node` allows every old version of Node: {{value}}.",
      refactor: 'start the range at the oldest version the code is tested on, such as `">=24"`.',
    },
  },
  create: (context) => ({
    Program(program) {
      const node = propertyOf(propertyOf(rootOf(program as unknown as JsonProgram), "engines")?.value, "node");
      if (node) checkRange(context, node);
      else context.report({ loc: START_OF_FILE, messageId: "missing" });
    },
  }),
});

function checkRange(context: Rule.RuleContext, { value }: JsonProperty): void {
  const oldest = oldestVersionIn(value.value);
  const data = { value: context.sourceCode.text.slice(...value.range) };
  if (oldest === null) context.report({ loc: value.loc, messageId: "invalid", data });
  else if (oldest === NO_OLDEST_VERSION) context.report({ loc: value.loc, messageId: "unbounded", data });
}
