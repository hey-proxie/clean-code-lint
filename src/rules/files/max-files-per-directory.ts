import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

import type { Rule } from "eslint";

import { compareCodeUnits } from "../../lib/code-unit-order.ts";
import { defineRule } from "../../lib/define-rule.ts";
import type { Options } from "./max-files-per-directory.types.ts";

/** How many code files a directory may hold: about one screen of a file tree. */
const DEFAULT_MAX = 20;

/** A code file by its extension, leaving out what stands beside one: a test, what tests share (`.test.support.ts`), a fixture, a story, its types, a declaration or a tool's configuration. */
const CODE_FILE = /\.[cm]?[jt]sx?$/;
const BESIDE_A_CODE_FILE = /(?:\.(?:(?:test|spec)(?:\.support)?|stories|types|config|d)|[-.]fixtures?)\.[cm]?[jt]sx?$/;

/** The names of the code files directly in `directory`, in order: none when it does not exist, as for code linted from standard input. One that cannot be read is an error. */
function codeFilesIn(directory: string): string[] {
  if (!existsSync(directory)) return [];
  return readdirSync(directory).filter((name) => CODE_FILE.test(name) && !BESIDE_A_CODE_FILE.test(name)).toSorted(compareCodeUnits);
}

/**
 * It reads the real path, `physicalFilename`: a processor gives a script inside another file, such as an `.astro` file, a path below
 * that file (`page.astro/1_1.ts`), and no directory is there.
 */
export default defineRule<Options>({
  name: "max-files-per-directory",
  type: "suggestion",
  description: "Keep at most 20 code files directly in one directory: put files that belong together in a directory of their own.",
  why: "A long flat list does not show a reader where to start, or which files belong together.",
  source: { entry: "FMT-09", title: "Clean Code, 2nd Edition", section: "chapter 6 Formatting § Conceptual Affinity" },
  messages: {
    tooMany: {
      problem: "The directory `{{directory}}` holds {{count}} code files, more than {{max}}.",
      refactor: "move the files that change together into a directory named after what they do (`src/claims/`, not `src/helpers/`).",
    },
  },
  schema: [{ type: "object", properties: { max: { type: "integer", minimum: 1 }, ignore: { type: "array", items: { type: "string" } } }, additionalProperties: false }],
  defaultOptions: [{ max: DEFAULT_MAX, ignore: [] }],
  create(context: Rule.RuleContext) {
    const { max = DEFAULT_MAX, ignore = [] } = (context.options[0] as Options[0] | undefined) ?? {};
    const directory = path.relative(context.cwd, path.dirname(context.physicalFilename)).replaceAll("\\", "/") || ".";
    if (ignore.some((pattern) => new RegExp(pattern).test(directory))) return {};
    return {
      Program(node) {
        const files = codeFilesIn(path.dirname(context.physicalFilename));
        const isReportedHere = path.basename(context.physicalFilename) === files[0];
        if (isReportedHere && files.length > max) context.report({ node, messageId: "tooMany", data: { directory, count: String(files.length), max: String(max) } });
      },
    };
  },
});
