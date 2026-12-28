import type { Rule } from "eslint";

import { asTs } from "../../lib/ast.ts";
import { defineRule } from "../../lib/define-rule.ts";
import { isExportedDeclaration, isInImportOrExport, lineSpan } from "../../lib/naming.ts";
import { declaredVariables, variableIdentifiers } from "../../lib/scopes.ts";
import type { VariableT } from "../../lib/scopes.types.ts";
import type { Options } from "./name-length-matches-scope.types.ts";

const ONE_LETTER = /^[A-Za-z]$/;
const BINDING_DEFS = new Set(["Variable", "Parameter", "FunctionName", "CatchClause"]);
const DEFAULT_MAX_LINES = 3;

function isCheckedOneLetterBinding(variable: VariableT): boolean {
  return ONE_LETTER.test(variable.name) && BINDING_DEFS.has(variable.defs[0].type) && !isAllowed(variable);
}

/** Whether `variable` is the `e` that by convention names the error in a `catch`. */
function isAllowed(variable: VariableT): boolean {
  const definition = variable.defs[0];
  return definition.type === "CatchClause" && variable.name === "e";
}

/** Reports through `context` the one-letter name of `variable` when it is exported, at the top level, or in a scope longer than `maxLines`. */
function reportOneLetterName(context: Rule.RuleContext, variable: VariableT, maxLines: number): void {
  const node = asTs(variable.defs[0].name) as never;
  const data = { name: variable.name, max: String(maxLines) };
  const scope = variable.scope;
  const lines = lineSpan(asTs(scope.block));
  if (isExported(variable)) context.report({ node, messageId: "exported", data });
  else if (scope.type === "module" || scope.type === "global") context.report({ node, messageId: "topLevel", data });
  else if (lines > maxLines) context.report({ node, messageId: "longScope", data: { ...data, lines: String(lines) } });
}

function isExported(variable: VariableT): boolean {
  return variable.defs.some((definition) => isExportedDeclaration(asTs(definition.name))) || variableIdentifiers(variable).some(isInImportOrExport);
}

export default defineRule<Options>({
  name: "name-length-matches-scope",
  type: "suggestion",
  description: "Use one-letter names only for local variables in very short scopes.",
  why: "A one-letter name only works while its declaration is in sight; used further away, it cannot be searched for or understood.",
  source: { entry: "NAM-02", title: "Clean Code, 2nd Edition", section: "chapter 4 Meaningful Names § Use Searchable Names" },
  schema: [
    {
      type: "object",
      properties: { maxLines: { type: "integer", minimum: 1, default: DEFAULT_MAX_LINES } },
      additionalProperties: false,
    },
  ],
  defaultOptions: [{ maxLines: DEFAULT_MAX_LINES }],
  messages: {
    longScope: {
      problem: "`{{name}}` is a one-letter name in a scope of {{lines}} lines (more than {{max}}).",
      refactor: "give it a search-friendly name that says what it holds; keep one-letter names for locals in scopes of a few lines.",
    },
    topLevel: {
      problem: "`{{name}}` is a one-letter name at the top level of the file, where the whole file can see it.",
      refactor: "give it a search-friendly name that says what it holds; keep one-letter names for locals in scopes of a few lines.",
    },
    exported: {
      problem: "`{{name}}` is a one-letter name that is exported, so other files use it too.",
      refactor: "give it a search-friendly name that says what it holds; keep one-letter names for locals in scopes of a few lines.",
    },
  },
  create(context) {
    const maxLines = (context.options[0] as Options[0] | undefined)?.maxLines ?? DEFAULT_MAX_LINES;
    return {
      "Program:exit"() {
        const variables = declaredVariables(context.sourceCode).filter(isCheckedOneLetterBinding);
        for (const variable of variables) reportOneLetterName(context, variable, maxLines);
      },
    };
  },
});
