/**
 * What `recommended`, `recommended-type-checked`, `typescript`, `typescript-extended` and `typescript-extended-type-checked` turn on, but for the rules of
 * `eslint-plugin-unicorn` (`src/unicorn-rules.ts`) and the basic rules (`src/basic-rules.ts`). The other configs' rules are in `src/opt-in-rules.ts`. They are written once as data so the ESLint config and the Oxlint config
 * are built from the same list. Every rule is `"error"` (the catalog's decision). Thresholds a source states are its values; the
 * others are the values the catalog's owner sign-off approved. A custom rule's threshold is its own default.
 */
import type { Linter } from "eslint";

/** The catalog entry each built-in rule comes from is in the doc comment on its entry. */
export const BUILT_IN_RULES = {
  /** FN-04: "three is usually my limit" */
  "max-params": ["error", { max: 3, countThis: "never" }],
  /** FN-01: "a dozen lines or less" */
  "max-lines-per-function": ["error", { max: 12, skipBlankLines: true, skipComments: true }],
  /** FN-03: "seldom be greater than one or two" */
  "max-depth": ["error", { max: 2 }],
  /** FN-02: owner sign-off */
  "complexity": ["error", { max: 15 }],
  /** FMT-01: between the book's "typically 200 lines long" and its "upper limit of 500" */
  "max-lines": ["error", { max: 300 }],
  /** CLS-01: "a single module or class per source file" */
  "max-classes-per-file": ["error", { max: 1 }],
  /** CD-02 */
  "no-else-return": ["error", { allowElseIf: false }],
  /** CD-01 */
  "no-unneeded-ternary": "error",
  /** FH-12 */
  "no-labels": "error",
  /** CMT-10: owner sign-off for `fixme` */
  "no-warning-comments": ["error", { terms: ["todo", "fixme"] }],
  /** FH-03 */
  "no-param-reassign": ["error", { props: true, ignorePropertyModificationsFor: ["acc", "accumulator"] }],
  /** CLS-05 */
  "no-fallthrough": "error",
  /** HRM-01 */
  "no-unreachable": "error",
  /** FH-08 */
  "no-empty": ["error", { allowEmptyCatch: false }],
  /** NAM-06, NAM-07: owner sign-off for `I` */
  "id-denylist": ["error", "l", "O", "I", "klass", "clazz"],
} as const;

/**
 * TS-09: a parameter prefixed with `_` is unused on purpose, and only a parameter. `reportUsedIgnorePattern` reports one that
 * is used after all, because its prefix then says something untrue. ESLint core, typescript-eslint and Oxlint all support it.
 */
export const UNUSED_PARAMETER_OPTIONS = { argsIgnorePattern: "^_", reportUsedIgnorePattern: true } as const;

/** HRM-01 in JavaScript: ESLint core's `no-unused-vars` has suggestions and no fix. */
export const JS_UNUSED_VARS = { "no-unused-vars": ["error", UNUSED_PARAMETER_OPTIONS] } as const;

/** HRM-01 in TypeScript: typescript-eslint's version, with its import removal under `--fix` turned off explicitly. */
export const TS_UNUSED_VARS = {
  "no-unused-vars": "off",
  "@typescript-eslint/no-unused-vars": ["error", { ...UNUSED_PARAMETER_OPTIONS, enableAutofixRemoval: { imports: false } }],
} as const;

/** CD-04: typescript-eslint's rule, which needs no type information and runs on JavaScript too. */
export const TYPESCRIPT_ESLINT_RULES = { "@typescript-eslint/prefer-for-of": "error" } as const;

/** Custom rules for every file, in `recommended`. */
export const SYNTAX_RULES = [
  "error-handling-is-one-thing",
  "fields-first",
  "loop-variable-in-loop",
  "max-block-statements",
  "name-length-matches-scope",
  "no-attribution-comments",
  "no-command-query-mix",
  "no-commented-out-code",
  "no-complex-condition",
  "no-encodings",
  "no-flag-argument",
  "no-getter-chains",
  "no-html-in-comments",
  "no-hybrid-class",
  "no-journal-comments",
  "no-mutable-static-state",
  "no-noise-words",
  "no-number-series-names",
  "filename-matches-module",
  "max-files-per-directory",
  "no-number-series-paths",
  "no-vague-paths",
  "no-overloaded-constructors",
  "no-position-markers",
  "no-protected-fields",
  "no-pure-delegator",
  "no-redundant-comments",
  "no-side-effects-in-predicates",
  "no-trivial-accessors",
  "one-switch-per-type",
  "return-boolean-directly",
  "stepdown-order",
] as const;

/** Custom rules for test files only (TST-04, TST-05, TST-07), in `recommended`. */
export const TEST_FILE_RULES = ["no-disabled-tests", "no-shared-test-state", "test-asserts"] as const;

/** Custom rules that need type information, in `recommended-type-checked` only. */
export const TYPE_CHECKED_RULES = [
  "law-of-demeter",
  "no-concrete-inheritance",
  "no-container-in-name",
  "no-subtype-check",
  "predicate-returns-boolean",
] as const;

/** FH-04's method-call half: the same rule, resolving `obj.method()` through types. */
export const TYPE_CHECKED_OPTIONS = { "no-command-query-mix": ["error", { checkMethodCalls: true }] } as const;

/**
 * The `typescript` config (ADR 0004), which `recommended` includes (ADR 0007): rules for the TypeScript type system and for JavaScript, from
 * `docs/catalog-typescript.md`. It applies to `ALL_FILES`, and adds no peer
 * dependency: its third-party rules are in the `-extended` configs only.
 */
export const TYPESCRIPT_RULES = ["ts-no-amd-dependency", "ts-no-definite-assignment-assertion", "ts-no-module-augmentation", "ts-no-null-and-undefined", "ts-no-nullable-type-alias", "ts-types-in-types-file"] as const;

/** TS-06: ESLint core's `eqeqeq`, which Oxlint also runs natively. `"always"` reports `x == null` too (owner sign-off). */
export const TYPESCRIPT_BUILT_IN_RULES = { eqeqeq: ["error", "always"] } as const;

/**
 * The opt-in `typescript-extended` config: the `third-party` entries of `docs/catalog-typescript.md` that need no type
 * information, listed one by one by their names in typescript-eslint, without its `@typescript-eslint/` prefix. They apply to
 * `TS_FILES`. Oxlint runs every one of them natively, as `typescript/<name>`, with the same options.
 */
export const TYPESCRIPT_EXTENDED_RULES = {
  /** TS-02: owner sign-off */
  "consistent-type-assertions": ["error", { assertionStyle: "never" }],
} as const;

/** TS-11: `eslint-plugin-promise`'s rule, on `ALL_FILES`. Oxlint runs it natively under the same name. */
export const PROMISE_RULES = ["prefer-catch"] as const;

/** TS-10 and TS-16: typescript-eslint's rules that need type information, in `typescript-extended-type-checked` only. */
export const TYPESCRIPT_TYPE_CHECKED_RULES = ["no-floating-promises", "switch-exhaustiveness-check"] as const;

const SOURCE_EXTENSIONS = "{js,mjs,cjs,jsx,ts,mts,cts,tsx}";
export const ALL_FILES = [`**/*.${SOURCE_EXTENSIONS}`];
export const TS_FILES = ["**/*.{ts,mts,cts,tsx}"];
/** TST-01: the files the test rules apply to, and where `TEST_FILE_LIMITS` holds. */
export const TEST_FILES = [`**/*.{test,spec}.${SOURCE_EXTENSIONS}`, `**/__tests__/**/*.${SOURCE_EXTENSIONS}`];

/** TST-01's two exceptions. A `describe` callback is a group of tests, not a function that does one thing, and a test file is a list of cases, so it may reach the book's upper limit. */
export const TEST_FILE_LIMITS = { "max-lines-per-function": "off", "max-lines": ["error", { max: 500 }] } satisfies Linter.RulesRecord;

export const PLUGIN_PREFIX = "clean-code";

export function prefixed(names: readonly string[]): Record<string, "error"> {
  return pluginRules(PLUGIN_PREFIX, names);
}

/** `rules` under `plugin`'s name, each `"error"`: `pluginRules("react", ["jsx-key"])` gives `{ "react/jsx-key": "error" }`. */
export function pluginRules(plugin: string, rules: readonly string[]): Record<string, "error"> {
  return Object.fromEntries(rules.map((name) => [`${plugin}/${name}`, "error"]));
}

export function prefixedOptions(rules: Record<string, readonly unknown[]>): Record<string, unknown> {
  return pluginSettings(PLUGIN_PREFIX, rules);
}

/** `rules`' settings under `plugin`'s name: `pluginSettings("typescript", { "no-explicit-any": "error" })` gives `{ "typescript/no-explicit-any": "error" }`. */
export function pluginSettings(plugin: string, rules: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(rules).map(([name, setting]) => [`${plugin}/${name}`, setting]));
}
