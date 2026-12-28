import type { Rule } from "eslint";

import { defineRule } from "../../lib/define-rule.ts";
import { pathNames } from "../../lib/path-names.ts";
import type { Options } from "./no-vague-paths.types.ts";

/** The names that say only that a file holds code: each one fits any file, so none says what is in this one. */
const VAGUE_WORDS = ["util", "utils", "utility", "utilities", "helper", "helpers", "misc", "miscellaneous", "common", "stuff", "things", "various", "general"];

/** What `name` is called without its extensions: `utils` for `utils.test.ts`. */
function stem(name: string): string {
  return name.split(".", 1)[0].toLowerCase();
}

export default defineRule<Options>({
  name: "no-vague-paths",
  type: "suggestion",
  description: "Do not call a file or a directory `utils`, `helpers`, `misc` or `common`: say what is in it.",
  why: "The name fits any code, so a reader cannot tell what is inside, and everything without a home ends up there.",
  source: { entry: "NAM-24", title: "Clean Code, 2nd Edition", section: "chapter 4 Meaningful Names § Make Meaningful Distinctions" },
  messages: {
    file: {
      problem: "The file name `{{name}}` does not say what is in the file.",
      refactor: "name the file after what it holds (`date-format.ts`, not `utils.ts`). If it holds unrelated things, give each a file of its own.",
    },
    directory: {
      problem: "The directory name `{{name}}` does not say what is in the directory.",
      refactor: "name the directory after what its files have in common (`dates/`, not `helpers/`), or move each file next to the code that uses it.",
    },
  },
  schema: [{ type: "object", properties: { words: { type: "array", items: { type: "string" } } }, additionalProperties: false }],
  defaultOptions: [{ words: VAGUE_WORDS }],
  create(context: Rule.RuleContext) {
    const vague = new Set((context.options[0] as Options[0] | undefined)?.words ?? VAGUE_WORDS);
    return {
      Program(node) {
        for (const { name, messageId } of pathNames(context.filename, context.cwd)) {
          if (vague.has(stem(name))) context.report({ node, messageId, data: { name } });
        }
      },
    };
  },
});
