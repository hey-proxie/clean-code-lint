import type { Rule } from "eslint";

import { defineRule } from "../../lib/define-rule.ts";
import { isNumberedTerm } from "../../lib/numbered-terms.ts";
import { pathNames } from "../../lib/path-names.ts";
import { words } from "../../lib/words.ts";
import type { Options } from "./no-number-series-paths.types.ts";

/** A version or a date: two or more numbers joined by `.`, `-` or `_` (`4.1.2`, `2-1-348`, `2026-12-23`). */
const VERSION_OR_DATE = /(?<![A-Za-z0-9])v?\d+(?:[._-]\d+)+(?![A-Za-z0-9])/g;

/** The number at the end of a name, with the word it is written on: `m2`, `part3`, or `2` alone. Three digits or more are an id, a year or a status code. */
const SERIES_MARKER = /^[a-z]*(?<!\d)\d{1,2}$/;

/** An API version (`v2`) or an HTML heading (`h1`): the number is what the name means. */
const NUMBERED_KIND = /^(?:v\d+|h[1-6])$/;

/** The series marker in `name` (`m2` in `gh-ledger-m2.ts`), looking at each part between its dots, or `null` when it has none. */
function seriesMarker(name: string): string | null {
  const parts = name.replaceAll(VERSION_OR_DATE, "").split(".");
  return parts.map(markerAtEnd).find((marker) => marker !== null) ?? null;
}

/** The series marker `part` ends in, or `null` when it ends in none or in a term with digits (`sha256`, `utf-8`, `v2`). */
function markerAtEnd(part: string): string | null {
  const [last = "", previous = ""] = words(part).toReversed();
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
