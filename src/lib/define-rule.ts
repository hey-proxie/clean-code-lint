/**
 * One shape for every rule in this plugin, so each report reads the same way to a person or an agent: the problem, why it matters
 * in our own words, and the refactor (ADR 0005). A rule of the opt-in `ai` config names its AI pattern and the harm it does in place
 * of the reason. Rules are written against the rule API ESLint and Oxlint share (ADR 0002), so `create` sees only
 * `context.sourceCode`, `context.options`, `context.report` and the visitor object.
 */
import type { Rule } from "eslint";

export const PACKAGE_NAME = "@hey-proxie/clean-code-lint";

/** The rules of the opt-in `ai` config are named `ai-<name>`, and their doc pages are under `docs/rules/ai/`. */
export const AI_RULE_PREFIX = "ai-";

/** The rules of the opt-in `typescript` config are named `ts-<name>`, and their doc pages are under `docs/rules/typescript/`. */
export const TYPESCRIPT_RULE_PREFIX = "ts-";

/** The rules of the opt-in `node` config are named `node-<name>`, and their doc pages are under `docs/rules/node/`. */
export const NODE_RULE_PREFIX = "node-";

/** The rules of the opt-in `react` config are named `react-<name>`, and their doc pages are under `docs/rules/react/`. */
export const REACT_RULE_PREFIX = "react-";

/** The rules of the opt-in `jsdoc` config are named `jsdoc-<name>`, and their doc pages are under `docs/rules/jsdoc/`. */
export const JSDOC_RULE_PREFIX = "jsdoc-";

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

interface SpecBase<Options extends unknown[]> {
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

/** A `typescript`, `node`, `react` or `jsdoc` rule: report-only, like an `ai` rule. */
export type LanguageRuleSpec<Options extends unknown[] = unknown[]> = Omit<RuleSpec<Options>, "fixable" | "requiresTypeChecking">;

interface DocsBase {
  description: string;
  url: string;
  requiresTypeChecking: boolean;
}

/** An `ai` rule's docs carry its pattern, and every other rule's its reason and its source. */
export type CleanCodeDocs =
  | (DocsBase & { why: string; source: RuleSource; pattern?: never })
  | (DocsBase & { pattern: AiPattern; why?: never; source?: never });

export type CleanCodeRule = Rule.RuleModule & { meta: Rule.RuleMetaData & { docs: CleanCodeDocs } };

export function defineRule<Options extends unknown[]>(spec: RuleSpec<Options>): CleanCodeRule {
  const docs: CleanCodeDocs = {
    description: spec.description,
    url: docsUrl(spec.name),
    requiresTypeChecking: spec.requiresTypeChecking ?? false,
    why: spec.why,
    source: spec.source,
  };
  return buildRule(spec, docs, (message) => reasonedMessage(message, spec.why));
}

/** The text of `message`: its problem, then its own reason or else the rule's `why`, then its refactor. */
export function reasonedMessage(message: MessageSpec, why: string): string {
  return `${message.problem} Why: ${message.why ?? why} Refactor: ${message.refactor}`;
}

/** Where the doc page of rule `ruleName` is served from: the published package's own `docs/rules/`, so the link moves with the package. */
export function docsUrl(ruleName: string): string {
  return `https://unpkg.com/${PACKAGE_NAME}/docs/rules/${ruleName}.md`;
}

export function defineAiRule<Options extends unknown[]>(spec: AiRuleSpec<Options>): CleanCodeRule {
  const docs: CleanCodeDocs = { description: spec.description, url: aiDocsUrl(spec.name), requiresTypeChecking: false, pattern: spec.pattern };
  return buildRule(spec, docs, (message) => aiMessage(message, spec.pattern));
}

/** The text of the `ai` rule's `message`: its problem, then the AI `pattern` and its harm, then its refactor. */
export function aiMessage(message: MessageSpec, pattern: AiPattern): string {
  return `${message.problem} AI pattern ${pattern.entry}, ${pattern.name}: ${pattern.harm} Refactor: ${message.refactor}`;
}

/** Where the doc page of the `ai` rule `ruleName` is served from. */
export function aiDocsUrl(ruleName: string): string {
  return `https://unpkg.com/${PACKAGE_NAME}/docs/rules/ai/${ruleName}.md`;
}

export function defineTypescriptRule<Options extends unknown[]>(spec: LanguageRuleSpec<Options>): CleanCodeRule {
  return defineLanguageRule(spec, typescriptDocsUrl(spec.name));
}

/** Where the doc page of the `typescript` rule `ruleName` is served from. */
export function typescriptDocsUrl(ruleName: string): string {
  return `https://unpkg.com/${PACKAGE_NAME}/docs/rules/typescript/${ruleName}.md`;
}

export function defineNodeRule<Options extends unknown[]>(spec: LanguageRuleSpec<Options>): CleanCodeRule {
  return defineLanguageRule(spec, nodeDocsUrl(spec.name));
}

/** Where the doc page of the `node` rule `ruleName` is served from. */
export function nodeDocsUrl(ruleName: string): string {
  return `https://unpkg.com/${PACKAGE_NAME}/docs/rules/node/${ruleName}.md`;
}

export function defineReactRule<Options extends unknown[]>(spec: LanguageRuleSpec<Options>): CleanCodeRule {
  return defineLanguageRule(spec, reactDocsUrl(spec.name));
}

/** Where the doc page of the `react` rule `ruleName` is served from. */
export function reactDocsUrl(ruleName: string): string {
  return `https://unpkg.com/${PACKAGE_NAME}/docs/rules/react/${ruleName}.md`;
}

export function defineJsdocRule<Options extends unknown[]>(spec: LanguageRuleSpec<Options>): CleanCodeRule {
  return defineLanguageRule(spec, jsdocDocsUrl(spec.name));
}

/** Where the doc page of the `jsdoc` rule `ruleName` is served from. */
export function jsdocDocsUrl(ruleName: string): string {
  return `https://unpkg.com/${PACKAGE_NAME}/docs/rules/jsdoc/${ruleName}.md`;
}

function defineLanguageRule<Options extends unknown[]>(spec: LanguageRuleSpec<Options>, url: string): CleanCodeRule {
  const docs: CleanCodeDocs = { description: spec.description, url, requiresTypeChecking: false, why: spec.why, source: spec.source };
  return buildRule(spec, docs, (message) => reasonedMessage(message, spec.why));
}

function buildRule<Options extends unknown[]>(spec: SpecBase<Options>, docs: CleanCodeDocs, write: (message: MessageSpec) => string): CleanCodeRule {
  const messages = Object.fromEntries(Object.entries(spec.messages).map(([id, message]) => [id, write(message)]));
  return {
    meta: { type: spec.type, docs, messages, schema: spec.schema ?? [], ...optionalMeta(spec) },
    create: spec.create,
  };
}

/** The `fixable` and `defaultOptions` of a rule's meta, each only when `spec` gives it. */
function optionalMeta<Options extends unknown[]>(spec: SpecBase<Options>): Pick<SpecBase<Options>, "fixable" | "defaultOptions"> {
  return {
    ...(spec.fixable ? { fixable: spec.fixable } : {}),
    ...(spec.defaultOptions ? { defaultOptions: spec.defaultOptions } : {}),
  };
}
