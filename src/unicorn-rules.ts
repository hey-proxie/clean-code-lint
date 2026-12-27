import { gte } from "semver";

/**
 * The rules of `eslint-plugin-unicorn` that `recommended` turns on, listed one by one under their entry
 * in `docs/catalog-unicorn.md`, by their names without the plugin's `unicorn/` prefix. The catalog also says where
 * every other rule of the plugin goes, and why (ADR 0006). None of the plugin's presets is used.
 */
export const UNICORN_RULES = {
  /** Names say what they mean */
  "EXT-01": [
    "name-replacements",
    "catch-error-name",
    "consistent-boolean-name",
    "consistent-compound-words",
    "consistent-tuple-labels",
    "no-anonymous-default-export",
    "no-named-default",
    "no-non-function-verb-prefix",
  ],
  /** Return early and keep the main path flat */
  "EXT-02": [
    "prefer-early-return",
    "prefer-continue",
    "prefer-combined-guards",
    "prefer-else-if",
    "prefer-hoisting-branch-code",
    "prefer-smaller-scope",
    "prefer-while-loop-condition",
    "prefer-block-statement-over-iife",
    "no-break-in-nested-loop",
    "no-declarations-before-early-exit",
    "no-duplicate-if-branches",
    "no-lonely-if",
    "no-useless-continue",
    "no-useless-switch-case",
  ],
  /** Conditions are positive and simple */
  "EXT-03": [
    "consistent-existence-index-check",
    "consistent-optional-chaining",
    "explicit-length-check",
    "no-double-comparison",
    "no-duplicate-logical-operands",
    "no-negated-array-predicate",
    "no-negated-comparison",
    "no-negated-condition",
    "no-negation-in-equality-check",
    "no-nested-ternary",
    "no-redundant-comparison",
    "no-subtraction-comparison",
    "no-typeof-undefined",
    "no-unnecessary-boolean-comparison",
    "no-unnecessary-nested-ternary",
    "no-useless-boolean-cast",
    "no-useless-length-check",
    "no-useless-logical-operand",
    "prefer-includes-over-repeated-comparisons",
    "prefer-logical-operator-over-ternary",
    "prefer-minimal-ternary",
    "prefer-simple-condition-first",
    "prefer-simplified-conditions",
  ],
  /** Declare intent when working with collections */
  "EXT-04": [
    "no-array-concat-in-loop",
    "no-array-from-fill",
    "no-array-method-this-argument",
    "no-array-reduce",
    "no-array-sort-for-min-max",
    "no-confusing-array-splice",
    "no-confusing-array-with",
    "no-duplicate-loops",
    "no-for-each",
    "no-for-loop",
    "no-magic-array-flat-depth",
    "no-new-array",
    "no-unnecessary-array-flat-depth",
    "no-unnecessary-array-flat-map",
    "no-unnecessary-array-splice-count",
    "no-unnecessary-slice-end",
    "no-unnecessary-splice",
    "no-unreadable-for-of-expression",
    "no-useless-iterator-to-array",
    "no-useless-spread",
    "prefer-array-find",
    "prefer-array-flat",
    "prefer-array-flat-map",
    "prefer-array-from-async",
    "prefer-array-from-map",
    "prefer-array-from-range",
    "prefer-array-index-of",
    "prefer-array-iterable-methods",
    "prefer-array-last-methods",
    "prefer-array-slice",
    "prefer-array-some",
    "prefer-at",
    "prefer-direct-iteration",
    "prefer-group-by",
    "prefer-has-check",
    "prefer-includes",
    "prefer-iterable-in-constructor",
    "prefer-iterator-helpers",
    "prefer-iterator-to-array",
    "prefer-iterator-to-array-at-end",
    "prefer-map-from-entries",
    "prefer-map-get",
    "prefer-negative-index",
    "prefer-object-from-entries",
    "prefer-object-iterable-methods",
    "prefer-set-has",
    "prefer-set-methods",
    "prefer-set-size",
    "prefer-simple-sort-comparator",
    "prefer-single-array-predicate",
    "prefer-single-call",
    "prefer-spread",
  ],
  /** No hidden side effects */
  "EXT-05": [
    "no-array-fill-with-reference-type",
    "no-array-reverse",
    "no-array-sort",
    "no-array-splice",
    "no-error-property-assignment",
    "no-exports-in-scripts",
    "no-global-object-property-assignment",
    "no-immediate-mutation",
    "no-loop-iterable-mutation",
    "no-return-array-push",
    "no-this-assignment",
    "no-this-outside-of-class",
    "no-top-level-assignment-in-function",
    "no-top-level-side-effects",
  ],
  /** Functions ask for little and do one thing */
  "EXT-06": [
    "consistent-function-scoping",
    "max-nested-calls",
    "no-object-as-default-parameter",
    "no-unnecessary-parameters",
    "no-unreadable-iife",
    "no-useless-recursion",
    "prefer-native-coercion-functions",
    "prefer-options-parameter",
  ],
  /** Errors keep their meaning */
  "EXT-07": [
    "error-message",
    "no-instanceof-builtins",
    "no-useless-error-capture-stack-trace",
    "prefer-aggregate-error",
    "prefer-optional-catch-binding",
    "prefer-type-error",
    "throw-new-error",
  ],
  /** Asynchronous code reads top to bottom */
  "EXT-08": [
    "explicit-timer-delay",
    "no-async-iterator-callback",
    "no-await-expression-member",
    "no-await-in-promise-methods",
    "no-multiple-promise-resolver-calls",
    "no-single-promise-in-promise-methods",
    "no-thenable",
    "no-unnecessary-await",
    "no-unsafe-promise-all-settled-values",
    "no-useless-promise-resolve-reject",
    "prefer-abort-signal-any",
    "prefer-abort-signal-timeout",
    "prefer-await",
    "prefer-promise-static-methods",
    "prefer-promise-with-resolvers",
    "prefer-top-level-await",
  ],
  /** No dead or needless code */
  "EXT-09": [
    "logical-assignment-operators",
    "no-abusive-eslint-disable",
    "no-console-spaces",
    "no-duplicate-set-values",
    "no-empty-file",
    "no-static-only-class",
    "no-unnecessary-fetch-options",
    "no-unnecessary-global-this",
    "no-unnecessary-polyfills",
    "no-unnecessary-string-trim",
    "no-unused-builtin-method-return",
    "no-unused-iterator-helper",
    "no-useless-coercion",
    "no-useless-collection-argument",
    "no-useless-compound-assignment",
    "no-useless-concat",
    "no-useless-delete-check",
    "no-useless-fallback-in-spread",
    "no-useless-override",
    "no-useless-re-export",
    "no-useless-set-construction",
    "no-useless-template-literals",
    "no-useless-undefined",
    "operator-assignment",
    "prefer-class-fields",
    "prefer-export-from",
    "prefer-identifier-import-export-specifiers",
    "prefer-object-define-properties",
    "prefer-object-destructuring-defaults",
    "prefer-single-object-destructuring",
    "prefer-unary-minus",
    "require-module-attributes",
    "require-module-specifiers",
  ],
  /** Use the language's own words */
  "EXT-10": [
    "class-reference-in-static-methods",
    "consistent-assert",
    "consistent-date-clone",
    "new-for-builtins",
    "no-magic-escape-sequences",
    "no-unreadable-array-destructuring",
    "no-unreadable-object-destructuring",
    "prefer-bigint-literals",
    "prefer-code-point",
    "prefer-date-now",
    "prefer-escaped-irregular-whitespace",
    "prefer-flat-math-min-max",
    "prefer-global-number-constants",
    "prefer-global-this",
    "prefer-literal-ascii",
    "prefer-math-abs",
    "prefer-math-constants",
    "prefer-math-min-max",
    "prefer-math-trunc",
    "prefer-modern-math-apis",
    "prefer-module",
    "prefer-number-coercion",
    "prefer-number-properties",
    "prefer-private-class-fields",
    "prefer-prototype-methods",
    "prefer-reflect-apply",
    "prefer-regexp-exec",
    "prefer-regexp-test",
    "prefer-response-static-json",
    "prefer-short-escape-sequences",
    "prefer-single-replace",
    "prefer-split-limit",
    "prefer-string-coercion",
    "prefer-string-match-all",
    "prefer-string-pad-start-end",
    "prefer-string-raw",
    "prefer-string-repeat",
    "prefer-string-replace-all",
    "prefer-string-slice",
    "prefer-string-starts-ends-with",
    "prefer-string-trim-start-end",
    "prefer-structured-clone",
    "prefer-unicode-code-point-escapes",
    "prefer-url-can-parse",
    "prefer-url-href",
    "prefer-url-search-parameters",
    "require-array-join-separator",
    "require-number-to-fixed-digits-argument",
    "require-spread-parentheses",
    "text-encoding-identifier-case",
  ],
  /** Code does what it appears to do */
  "EXT-11": [
    "no-accessor-recursion",
    "no-accidental-bitwise-operator",
    "no-boolean-sort-comparator",
    "no-chained-comparison",
    "no-collection-bracket-access",
    "no-computed-property-existence-check",
    "no-constant-zero-expression",
    "no-impossible-length-comparison",
    "no-incomplete-accessor-override",
    "no-invalid-argument-count",
    "no-invalid-character-comparison",
    "no-invalid-fetch-options",
    "no-invalid-intl-options",
    "no-invalid-property-descriptor",
    "no-invalid-response-options",
    "no-invalid-temporal-arithmetic",
    "no-invalid-url-protocol-comparison",
    "no-invalid-well-known-symbol-methods",
    "no-mismatched-map-key",
    "no-misrefactored-assignment",
    "no-nonstandard-builtin-properties",
    "no-object-methods-with-collections",
    "no-uncalled-method",
    "no-undeclared-class-members",
    "no-unsafe-buffer-conversion",
    "no-unsafe-json-serialization",
    "no-unsafe-property-key",
    "no-unsafe-sqlite-interpolation",
    "no-unsafe-string-replacement",
    "no-url-in-search-params",
    "no-using-resource-escape",
    "no-xor-as-exponentiation",
    "prefer-https",
    "prefer-number-is-safe-integer",
    "require-array-sort-compare",
    "require-proxy-trap-boolean-return",
    "require-text-decoder-streaming",
  ],
} as const;

/**
 * The rules of `eslint-plugin-unicorn` that are right only with type information, in `recommended-type-checked` only.
 * Without it `prefer-default-parameters` cannot see that a value may be `null`, which a default parameter does not replace, and
 * asks for a change that breaks the code: in atomaut it reported 147 of 149 such places, and 9 with type information.
 */
export const UNICORN_TYPE_CHECKED_RULES = ["prefer-default-parameters"] as const;

/**
 * The rules that ask for a feature Node gained after 22, by the first version that has it. Each is turned on only for a project
 * whose `engines.node` starts at that version or later, so no rule asks for code that a supported version cannot run.
 */
export const NEWER_NODE_RULES = {
  "24.0.0": [
    "prefer-dispose",
    "prefer-error-is-error",
    "prefer-promise-try",
    "prefer-regexp-escape",
  ],
  "26.0.0": [
    "prefer-get-or-insert-computed",
    "prefer-iterator-concat",
    "prefer-temporal",
    "prefer-temporal-conversion",
    "prefer-uint8array-base64",
    "prefer-uint8array-hex",
  ],
} as const;

/**
 * The settings that differ from the plugin's defaults, by rule.
 * - `name-replacements` (EXT-01): the defaults shorten `application` to `app` and `configuration` to `config`, which is the
 *   abbreviation the entry is against; `i` and `j` are fine in the short scopes NAM-02 allows; and `props` and `ref` are React's
 *   own words (NAM-18).
 * - `consistent-boolean-name` (EXT-01): a function's name says what it does or asks, so `closeRow` that answers whether it closed is not
 *   `didCloseRow`. `prohibit` keeps the other half: a function named with a question word answers a boolean.
 * - `no-useless-undefined` (EXT-09): an `undefined` passed to a required parameter cannot be left out in TypeScript.
 */
const UNICORN_OPTIONS = {
  "name-replacements": { replacements: { application: false, applications: false, configuration: false, i: false, j: false, props: false, ref: false, refs: false } },
  "consistent-boolean-name": { checkFunctions: "prohibit" },
  "no-useless-undefined": { checkArguments: false },
} as const;

/**
 * The rules of the opt-in `browser` config, for code that uses the DOM, by their entry in `docs/catalog-browser.md`.
 */
export const BROWSER_RULES = {
  /** An event listener does what it says */
  "BRW-01": [
    "no-invalid-remove-event-listener",
    "no-late-current-target-access",
    "no-late-event-control",
    "no-prevent-default-in-passive-listener",
    "prefer-add-event-listener",
    "prefer-add-event-listener-options",
    "prefer-keyboard-event-key",
  ],
  /** The browser gets values it accepts */
  "BRW-02": [
    "no-incorrect-query-selector",
    "no-invalid-boolean-attribute-value",
    "no-invalid-dom-token",
    "no-invalid-file-input-accept",
    "no-invalid-style-set-property",
    "no-selector-as-dom-name",
    "require-css-escape",
  ],
  /** Nothing untrusted gets in or out */
  "BRW-03": [
    "no-document-cookie",
    "no-unsafe-dom-html",
    "require-post-message-target-origin",
  ],
  /** Say it with the DOM's own words */
  "BRW-04": [
    "better-dom-traversing",
    "dom-node-dataset",
    "prefer-blob-reading-methods",
    "prefer-classlist-toggle",
    "prefer-dom-node-append",
    "prefer-dom-node-remove",
    "prefer-dom-node-replace-children",
    "prefer-dom-node-text-content",
    "prefer-location-assign",
    "prefer-modern-dom-apis",
    "prefer-scoped-selector",
    "prefer-toggle-attribute",
  ],
  /** No needless work */
  "BRW-05": [
    "no-blob-to-file",
    "no-canvas-to-image",
    "prefer-observer-apis",
    "prefer-path2d",
    "require-passive-events",
  ],
} as const;

/** The rules `node-extended` takes from this plugin: NODE-11 to NODE-13 of `docs/catalog-node.md`. */
export const NODE_UNICORN_RULES = ["no-new-buffer", "prefer-import-meta-properties", "prefer-node-protocol"] as const;

/**
 * The rules of `UNICORN_RULES` that Oxlint also turns on by default from its native copy of the plugin, as `unicorn/<name>`. The Oxlint config
 * turns the native copies off, so a defect is reported once.
 */
export const OXLINT_NATIVE_DEFAULTS = [
  "no-await-in-promise-methods",
  "no-empty-file",
  "no-invalid-fetch-options",
  "no-new-array",
  "no-single-promise-in-promise-methods",
  "no-thenable",
  "no-unnecessary-await",
  "no-useless-fallback-in-spread",
  "no-useless-length-check",
  "no-useless-spread",
  "prefer-set-size",
  "prefer-string-starts-ends-with",
] as const;

/** The same for `BROWSER_RULES`. */
export const OXLINT_NATIVE_BROWSER_DEFAULTS = ["no-invalid-remove-event-listener"] as const;

/**
 * EXT-05's one exception in test files: a test swaps a global, such as `fetch`, for a stand-in and puts it back. The rule's own page
 * says to turn it off for test files rather than on each line.
 */
export const UNICORN_TEST_FILE_OFF = { "no-global-object-property-assignment": "off" } as const;

/** The setting of every rule in `UNICORN_RULES`, by its name without the prefix: `"error"`, with its options where it has any. */
export const UNICORN_SETTINGS: Record<string, unknown> = {
  ...Object.fromEntries(Object.values(UNICORN_RULES).flat().map((name) => [name, "error"])),
  ...Object.fromEntries(Object.entries(UNICORN_OPTIONS).map(([name, options]) => [name, ["error", options]])),
};

/**
 * The settings for a project whose oldest supported Node version is `oldestNode`: `UNICORN_SETTINGS`, and the rules of
 * `NEWER_NODE_RULES` that version can follow. A project that does not say, for which `oldestNode` is null, gets none of those.
 */
export function unicornSettings(oldestNode: string | null): Record<string, unknown> {
  const supported = Object.entries(NEWER_NODE_RULES).filter(([since]) => oldestNode !== null && gte(oldestNode, since));
  return { ...UNICORN_SETTINGS, ...Object.fromEntries(supported.flatMap(([, names]) => names).map((name) => [name, "error"])) };
}
