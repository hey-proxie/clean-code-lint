import type { Rule } from "eslint";

import { asTs } from "../../lib/ast.ts";
import { defineRule } from "../../lib/define-rule.ts";
import { isNumberedTerm } from "../../lib/numbered-terms.ts";
import { allScopes } from "../../lib/scopes.ts";
import type { VariableT } from "../../lib/scopes.types.ts";
import { words } from "../../lib/words.ts";

const NUMBERED = /^(.*?[A-Za-z$])_?(\d+)$/;

/** Reports through `context` each name of each number series among `scopeVariables`, the bindings of one scope. */
function reportSeriesIn(context: Rule.RuleContext, scopeVariables: VariableT[]): void {
  const variables = scopeVariables.filter((variable) => variable.defs.length > 0);
  const names = new Set(variables.map((variable) => variable.name));
  for (const [stem, numbered] of seriesIn(variables)) {
    const series = [...(names.has(stem) ? [stem] : []), ...numbered.map((variable) => variable.name)];
    reportSeries(context, numbered, series);
  }
}

/** Reports through `context` each name of `numbered`, listing the other names of its `series`. */
function reportSeries(context: Rule.RuleContext, numbered: VariableT[], series: string[]): void {
  for (const variable of numbered) {
    const others = series.filter((name) => name !== variable.name).map((name) => `\`${name}\``).join(", ");
    context.report({ node: asTs(variable.defs[0].name) as never, messageId: "series", data: { name: variable.name, others } });
  }
}

/** The series among `variables`, the bindings of one scope: each stem with the numbered names, and the bare stem if it is declared too. */
function seriesIn(variables: VariableT[]): Map<string, VariableT[]> {
  const byStem = new Map<string, VariableT[]>();
  for (const variable of variables) {
    const stem = seriesStem(variable.name);
    if (stem) byStem.set(stem, [...(byStem.get(stem) ?? []), variable]);
  }
  const names = new Set(variables.map((variable) => variable.name));
  for (const [stem, numbered] of byStem) {
    if (numbered.length + (names.has(stem) ? 1 : 0) < 2) byStem.delete(stem);
  }
  return byStem;
}

/** The stem of the number-series `name` (`list` for `list1` and `list_2`), or `null` when the digits are part of a term. */
function seriesStem(name: string): string | null {
  const match = NUMBERED.exec(name);
  if (!match) return null;
  const stem = match[1];
  const last = words(name).at(-1) ?? "";
  if (isNumberedTerm(last)) return null;
  return stem.length > 1 ? stem : null;
}

export default defineRule({
  name: "no-number-series-names",
  type: "suggestion",
  description: "Make meaningful distinctions: no bindings in one scope that differ only by a trailing number (`list1`, `list2`).",
  why: "`list1` and `list2` do not say how the two differ, so a reader has to trace both, and mixing them up looks right.",
  source: { entry: "NAM-04", title: "Clean Code, 2nd Edition", section: "chapter 4 Meaningful Names § Make Meaningful Distinctions" },
  messages: {
    series: {
      problem: "`{{name}}` differs from {{others}} in the same scope only by its number.",
      refactor: "give each binding a name that says how its value differs from the others (`source` and `destination`, not `a1` and `a2`).",
    },
  },
  create(context) {
    return {
      "Program:exit"() {
        for (const scope of allScopes(context.sourceCode)) reportSeriesIn(context, scope.variables);
      },
    };
  },
});
