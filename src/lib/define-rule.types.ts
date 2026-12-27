import type { Rule } from "eslint";

/** Where a rule comes from: a short reference for its doc page. The reason a report gives is the rule's own `why`. */
export interface RuleSource {
  /** The catalog entry id, such as `FH-01`. */
  entry: string;
  /** The title of the source, such as `Clean Code, 2nd Edition`. */
  title: string;
  /** The part of it, such as `chapter 8 Function Heuristics § Flag Arguments`. */
  section: string;
}

/**
 * The habit of AI-generated code an `ai` rule checks, from its `docs/catalog-ai.md` entry. It takes the place of
 * a `why` and a source: an `ai` rule is justified by the pattern and the harm it does (ADR 0003).
 */
export interface AiPattern {
  /** The catalog entry id, such as `AI-01`. */
  entry: string;
  /** The pattern's short name, such as `narrating comments`. */
  name: string;
  /** One sentence on the harm the pattern does. */
  harm: string;
}

/** One report a rule can make. `problem` may use `{{placeholders}}` filled from the report's `data`. */
export interface MessageSpec {
  problem: string;
  /** The reason for this report, where the rule's own `why` does not fit it. */
  why?: string;
  refactor: string;
}

export interface SpecBase<Options extends unknown[]> {
  name: string;
  type: "problem" | "suggestion" | "layout";
  description: string;
  messages: Record<string, MessageSpec>;
  /** Set when the rule has an autofix (complete or partial). */
  fixable?: "code";
  /** Set when the rule needs TypeScript type information, so it ships only in `recommended-type-checked`. */
  requiresTypeChecking?: boolean;
  schema?: Rule.RuleMetaData["schema"];
  defaultOptions?: Options;
  create: (context: Rule.RuleContext) => Rule.RuleListener;
}

export interface RuleSpec<Options extends unknown[] = unknown[]> extends SpecBase<Options> {
  /** One sentence in our own words: what goes wrong for the reader or the program when the rule is broken. */
  why: string;
  source: RuleSource;
}

/** An `ai` rule: report-only, so it has no `fixable`, and it names the AI pattern where another rule gives its `why`. */
export interface AiRuleSpec<Options extends unknown[] = unknown[]> extends Omit<SpecBase<Options>, "fixable" | "requiresTypeChecking"> {
  pattern: AiPattern;
}

/** A `typescript`, `node`, `react`, `jsdoc` or `package-json` rule: report-only, like an `ai` rule. */
export type LanguageRuleSpec<Options extends unknown[] = unknown[]> = Omit<RuleSpec<Options>, "fixable" | "requiresTypeChecking">;

export interface DocumentationBase {
  description: string;
  url: string;
  requiresTypeChecking: boolean;
}

/** An `ai` rule's docs carry its pattern, and every other rule's its reason and its source. */
export type CleanCodeDocumentation =
  | (DocumentationBase & { why: string; source: RuleSource; pattern?: never })
  | (DocumentationBase & { pattern: AiPattern; why?: never; source?: never });

export type CleanCodeRule = Rule.RuleModule & { meta: Rule.RuleMetaData & { docs: CleanCodeDocumentation } };

/** Writes the text of one message. */
export type MessageWriter = (message: MessageSpec) => string;
