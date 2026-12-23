import { isAbsolute, relative } from "node:path";
import type { Rule } from "eslint";
import { defineRule } from "../lib/define-rule.ts";
import { words } from "../lib/names.ts";
import { isNumberedTerm } from "../lib/numbered-terms.ts";

type Options = [{ ignore?: string[] }];

/** One name on the path of the linted file: its own, or that of a directory it is in. */
interface PathName {
  name: string;
  messageId: "directory" | "file";
}

/** A version or a date: two or more numbers joined by `.`, `-` or `_` (`4.1.2`, `2-1-348`, `2026-12-23`). */
const VERSION_OR_DATE = /(?<![A-Za-z0-9])v?\d+(?:[._-]\d+)+(?![A-Za-z0-9])/g;

/** The number at the end of a name, with the word it is written on: `m2`, `part3`, or `2` alone. Three digits or more are an id, a year or a status code. */
const SERIES_MARKER = /^[a-z]*(?<!\d)\d{1,2}$/;

/** An API version (`v2`) or an HTML heading (`h1`): the number is what the name means. */
const NUMBERED_KIND = /^(?:v\d+|h[1-6])$/;

/** The names on the path of `filename` below `root`, the directory the linter runs in, so a report never depends on where the project is checked out. */
function pathNames(filename: string, root: string): PathName[] {
  const names = relative(root, filename).split(/[\\/]/);
  const file: PathName = { name: names.at(-1) ?? "", messageId: "file" };
  if (names[0] === ".." || isAbsolute(relative(root, filename))) return [file];
  return [...names.slice(0, -1).map((name): PathName => ({ name, messageId: "directory" })), file];
}

/** The series marker in `name` (`m2` in `gh-ledger-m2.ts`), looking at each part between its dots, or `null` when it has none. */
function seriesMarker(name: string): string | null {
  const parts = name.replace(VERSION_OR_DATE, "").split(".");
  return parts.map(markerAtEnd).find((marker) => marker !== null) ?? null;
}

/** The series marker `part` ends in, or `null` when it ends in none or in a term with digits (`sha256`, `utf-8`, `v2`). */
function markerAtEnd(part: string): string | null {
  const [last = "", previous = ""] = words(part).reverse();
  if (!SERIES_MARKER.test(last)) return null;
  const isTerm = [last, previous + last].some((word) => isNumberedTerm(word) || NUMBERED_KIND.test(word));
  return isTerm ? null : last;
}

export default defineRule<Options>({
  name: "no-number-series-paths",
  type: "suggestion",
  description: "Name files and directories after what they hold: no numbered pieces (`gh-ledger-m2.ts`, `part3/`).",
  why: "A number says which piece a file is, not what is in it, so a reader has to open every piece to find the code they need.",
  source: { entry: "NAM-23", title: "Clean Code, 2nd Edition", section: "chapter 4 Meaningful Names § Make Meaningful Distinctions" },
  messages: {
    file: {
      problem: "The file `{{name}}` is a numbered piece: `{{marker}}` says which piece it is, not what it holds.",
      refactor: "divide the code by responsibility and name each file after what it holds (`retry-queue.ts`, not `gh-ledger-m2.ts`). If no honest name fits, divide it in a different place.",
    },
    directory: {
      problem: "The directory `{{name}}` is a numbered piece: `{{marker}}` says which piece it is, not what it holds.",
      refactor: "name the directory after what its files have in common (`alarms/`, not `ledger-2/`). If they have nothing in common, group them differently.",
    },
  },
  schema: [{ type: "object", properties: { ignore: { type: "array", items: { type: "string" } } }, additionalProperties: false }],
  defaultOptions: [{ ignore: [] }],
  create(context: Rule.RuleContext) {
    const ignored = ((context.options[0] as Options[0] | undefined)?.ignore ?? []).map((pattern) => new RegExp(pattern));
    return {
      Program(node) {
        for (const { name, messageId } of pathNames(context.filename, context.cwd)) {
          const marker = ignored.some((pattern) => pattern.test(name)) ? null : seriesMarker(name);
          if (marker) context.report({ node, messageId, data: { name, marker } });
        }
      },
    };
  },
});
