/**
 * One shape for every rule in this plugin, so each report reads the same way to a person or an agent: the problem, why it matters
 * in our own words, and the refactor (ADR 0005). A rule of the opt-in `ai` config names its AI pattern and the harm it does in place
 * of the reason. Rules are written against the rule API ESLint and Oxlint share (ADR 0002), so `create` sees only
 * `context.sourceCode`, `context.options`, `context.report` and the visitor object.
 */
import type { AiPattern, AiRuleSpec, CleanCodeDocumentation, CleanCodeRule, LanguageRuleSpec, MessageSpec, MessageWriter, RuleSpec, SpecBase } from "./define-rule.types.ts";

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

/** The rules of the opt-in `package-json` config are named `package-json-<name>`, and their doc pages are under `docs/rules/package-json/`. */
export const PACKAGE_JSON_RULE_PREFIX = "package-json-";

export function defineRule<Options extends unknown[]>(spec: RuleSpec<Options>): CleanCodeRule {
  const documentation: CleanCodeDocumentation = {
    description: spec.description,
    url: documentationUrl(spec.name),
    requiresTypeChecking: spec.requiresTypeChecking ?? false,
    why: spec.why,
    source: spec.source,
  };
  return buildRule(spec, documentation, (message) => reasonedMessage(message, spec.why));
}

/** The text of `message`: its problem, then its own reason or else the rule's `why`, then its refactor. */
export function reasonedMessage(message: MessageSpec, why: string): string {
  return `${message.problem} Why: ${message.why ?? why} Refactor: ${message.refactor}`;
}

/** Where the doc page of rule `ruleName` is served from: the published package's own `docs/rules/`, so the link moves with the package. */
export function documentationUrl(ruleName: string): string {
  return `https://unpkg.com/${PACKAGE_NAME}/docs/rules/${ruleName}.md`;
}

export function defineAiRule<Options extends unknown[]>(spec: AiRuleSpec<Options>): CleanCodeRule {
  const documentation: CleanCodeDocumentation = { description: spec.description, url: aiDocumentationUrl(spec.name), requiresTypeChecking: false, pattern: spec.pattern };
  return buildRule(spec, documentation, (message) => aiMessage(message, spec.pattern));
}

/** The text of the `ai` rule's `message`: its problem, then the AI `pattern` and its harm, then its refactor. */
export function aiMessage(message: MessageSpec, pattern: AiPattern): string {
  return `${message.problem} AI pattern ${pattern.entry}, ${pattern.name}: ${pattern.harm} Refactor: ${message.refactor}`;
}

/** Where the doc page of the `ai` rule `ruleName` is served from. */
export function aiDocumentationUrl(ruleName: string): string {
  return `https://unpkg.com/${PACKAGE_NAME}/docs/rules/ai/${ruleName}.md`;
}

export function defineTypescriptRule<Options extends unknown[]>(spec: LanguageRuleSpec<Options>): CleanCodeRule {
  return defineLanguageRule(spec, typescriptDocumentationUrl(spec.name));
}

/** Where the doc page of the `typescript` rule `ruleName` is served from. */
export function typescriptDocumentationUrl(ruleName: string): string {
  return `https://unpkg.com/${PACKAGE_NAME}/docs/rules/typescript/${ruleName}.md`;
}

export function defineNodeRule<Options extends unknown[]>(spec: LanguageRuleSpec<Options>): CleanCodeRule {
  return defineLanguageRule(spec, nodeDocumentationUrl(spec.name));
}

/** Where the doc page of the `node` rule `ruleName` is served from. */
export function nodeDocumentationUrl(ruleName: string): string {
  return `https://unpkg.com/${PACKAGE_NAME}/docs/rules/node/${ruleName}.md`;
}

export function defineReactRule<Options extends unknown[]>(spec: LanguageRuleSpec<Options>): CleanCodeRule {
  return defineLanguageRule(spec, reactDocumentationUrl(spec.name));
}

/** Where the doc page of the `react` rule `ruleName` is served from. */
export function reactDocumentationUrl(ruleName: string): string {
  return `https://unpkg.com/${PACKAGE_NAME}/docs/rules/react/${ruleName}.md`;
}

export function defineJsdocRule<Options extends unknown[]>(spec: LanguageRuleSpec<Options>): CleanCodeRule {
  return defineLanguageRule(spec, jsdocDocumentationUrl(spec.name));
}

/** Where the doc page of the `jsdoc` rule `ruleName` is served from. */
export function jsdocDocumentationUrl(ruleName: string): string {
  return `https://unpkg.com/${PACKAGE_NAME}/docs/rules/jsdoc/${ruleName}.md`;
}

export function definePackageJsonRule<Options extends unknown[]>(spec: LanguageRuleSpec<Options>): CleanCodeRule {
  return defineLanguageRule(spec, packageJsonDocumentationUrl(spec.name));
}

/** Where the doc page of the `package-json` rule `ruleName` is served from. */
export function packageJsonDocumentationUrl(ruleName: string): string {
  return `https://unpkg.com/${PACKAGE_NAME}/docs/rules/package-json/${ruleName}.md`;
}

function defineLanguageRule<Options extends unknown[]>(spec: LanguageRuleSpec<Options>, url: string): CleanCodeRule {
  const documentation: CleanCodeDocumentation = { description: spec.description, url, requiresTypeChecking: false, why: spec.why, source: spec.source };
  return buildRule(spec, documentation, (message) => reasonedMessage(message, spec.why));
}

function buildRule<Options extends unknown[]>(spec: SpecBase<Options>, documentation: CleanCodeDocumentation, write: MessageWriter): CleanCodeRule {
  const messages = Object.fromEntries(Object.entries(spec.messages).map(([id, message]) => [id, write(message)]));
  return {
    meta: { type: spec.type, docs: documentation, messages, schema: spec.schema ?? [], ...optionalMeta(spec) },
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
