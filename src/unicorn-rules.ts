import { gte } from "semver";

import { UNICORN_MEANING_RULES } from "./unicorn/unicorn-meaning-rules.ts";
import { UNICORN_READING_RULES } from "./unicorn/unicorn-reading-rules.ts";
import { UNICORN_STYLE_RULES } from "./unicorn/unicorn-style-rules.ts";

/**
 * The rules of `eslint-plugin-unicorn` that `recommended` turns on, listed one by one under their entry
 * in `docs/catalog-unicorn.md`, by their names without the plugin's `unicorn/` prefix. The catalog also says where
 * every other rule of the plugin goes, and why (ADR 0006). None of the plugin's presets is used.
 */
export const UNICORN_RULES = { ...UNICORN_READING_RULES, ...UNICORN_MEANING_RULES, ...UNICORN_STYLE_RULES } as const;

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
 * - `filename-case` (EXT-12): a file is named `order-list.ts`, or `OrderList.tsx` after the component or class it holds.
 * - `import-style` (EXT-12): a function of `node:path` may also be imported by its name, since `join` says what it does.
 */
const UNICORN_OPTIONS = {
  "name-replacements": { replacements: { application: false, applications: false, configuration: false, i: false, j: false, props: false, ref: false, refs: false } },
  "consistent-boolean-name": { checkFunctions: "prohibit" },
  "no-useless-undefined": { checkArguments: false },
  "filename-case": { cases: { kebabCase: true, pascalCase: true } },
  "import-style": { styles: { path: { named: true } } },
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
