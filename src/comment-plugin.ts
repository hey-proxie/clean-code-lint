/**
 * `@eslint-community/eslint-plugin-eslint-comments`, as Oxlint loads it through `jsPlugins`. It is this package's dependency, which the
 * project cannot always name.
 */
import eslintComments from "@eslint-community/eslint-plugin-eslint-comments";
import type { AST, ESLint, Rule } from "eslint";

import type { LocatedReport } from "./comment-plugin.types.ts";

const requireDescription = eslintComments.rules?.["require-description"] as Rule.RuleModule;

const requireDescriptionInOxlint: Rule.RuleModule = { ...requireDescription, create: (context) => requireDescription.create(reportingInsideTheFile(context)) };

const plugin: ESLint.Plugin = { rules: { "require-description": requireDescriptionInOxlint } };

export default plugin;

/**
 * `context`, with each report moved to where its line starts. The plugin reports at column -1, so that ESLint does not let the comment
 * turn the report off. On the first line of a file that is before the file starts, and Oxlint stops with an error.
 */
function reportingInsideTheFile(context: Rule.RuleContext): Rule.RuleContext {
  const report = (descriptor: LocatedReport) => context.report({ ...descriptor, loc: fromColumnZero(descriptor.loc) });
  return Object.create(context, { report: { value: report } });
}

/** The location from `start` to `end`, with no column before the start of its line. */
function fromColumnZero({ start, end }: AST.SourceLocation): AST.SourceLocation {
  return { start: { ...start, column: Math.max(0, start.column) }, end };
}
