/** What the opt-in configs `ai`, `node`, `node-extended`, `react`, `react-extended` and `jsdoc` turn on, and the files the React rules apply to. Both linters' configs are built from these lists, as from `src/configs.ts`. */

/**
 * The opt-in `ai` config (ADR 0003): rules for the habits of AI-generated code, from `docs/catalog-ai.md`.
 * It stands alone, so it can be used with `recommended` or without it.
 */
export const AI_RULES = [
  "ai-no-ceremonial-catch",
  "ai-no-emoji",
  "ai-no-inline-comments",
  "ai-no-placeholder-implementation",
  "ai-no-placeholder-values",
] as const;

/** A stub body and a placeholder value are what a test is allowed to use (AI-03, AI-05). */
export const AI_TEST_FILE_OFF = {
  "clean-code/ai-no-placeholder-implementation": "off",
  "clean-code/ai-no-placeholder-values": "off",
} as const;

/**
 * The opt-in `node` config (ADR 0004): rules for Node's event loop and error model, from `docs/catalog-node.md`.
 * It stacks on `recommended`: `[...recommended, ...node]`. It adds no peer dependency.
 */
export const NODE_RULES = [
  "node-exit-after-fatal-error",
  "node-no-error-message-matching",
  "node-no-recursive-next-tick",
  "node-no-sync-in-handler",
] as const;

/**
 * NODE-08: the callback-error name pattern, owner sign-off. `eslint-plugin-n`'s default matches only `err`; this adds `error`.
 * The same value is the ESLint and the Oxlint setting.
 */
export const CALLBACK_ERROR_PATTERN = "^(err|error)$";

/**
 * The opt-in `node-extended` config: the `third-party` entries of `docs/catalog-node.md`, listed one by one. It stacks on
 * `node`. It leaves out `n/no-process-exit`, which would report the exit NODE-04 asks for, and `n/no-sync`, which reports the
 * startup reads NODE-01 leaves alone, and it uses none of `eslint-plugin-n`'s presets.
 */
export const NODE_EXTENDED_RULES = { "n/handle-callback-err": ["error", CALLBACK_ERROR_PATTERN] } as const;

/**
 * The opt-in `react` config (ADR 0004): rules for React components and hooks, from `docs/catalog-react.md`. It stacks
 * on `recommended`: `[...recommended, ...react]`, applies to `REACT_FILES` only, and adds no peer dependency. It overrides no
 * rule of `recommended`: components and custom hooks keep FN-01's 12 lines (the catalog's "Conflicts", item 1).
 */
export const REACT_RULES = ["react-no-state-mutation", "react-no-untyped-empty-state"] as const;

/**
 * The opt-in `react-extended` config: the `third-party` entries of `docs/catalog-react.md`, listed one by one, each `"error"`,
 * by their names in `eslint-plugin-react-hooks` (RCT-01, RCT-02, RCT-03) and `eslint-plugin-react` (RCT-04). It stacks on
 * `react` and uses neither plugin's preset, whose `exhaustive-deps` is a warning. Oxlint's native `react` plugin has every one of
 * them under the same rule name, as `react/<name>`.
 */
export const REACT_HOOKS_RULES = ["rules-of-hooks", "exhaustive-deps"] as const;
export const REACT_JSX_RULES = ["jsx-key", "no-array-index-key"] as const;

/** `eslint-plugin-react-refresh`'s rule in `react-extended` (RCT-12), on component files. A constant beside a component does not stop fast refresh. */
export const REACT_REFRESH_RULES = { "only-export-components": ["error", { allowConstantExport: true }] } as const;

/** `@tanstack/eslint-plugin-query`'s rules in the opt-in `tanstack-query` config, by their entry in `docs/catalog-tanstack-query.md`. */
export const QUERY_RULES = {
  /** The cache knows what it holds */
  "QRY-01": ["exhaustive-deps", "stable-query-client", "prefer-query-options"],
  /** A component renders only when its data changes */
  "QRY-02": ["no-rest-destructuring", "no-unstable-deps", "no-unfiltered-cache-subscribe"],
  /** TypeScript can work out the types */
  "QRY-03": ["infinite-query-property-order", "mutation-property-order"],
} as const;

/**
 * The opt-in `jsdoc` config: the `third-party` entries of `docs/catalog-jsdoc.md`, `eslint-plugin-jsdoc`'s rules that check a
 * doc comment is well-formed, listed one by one, each `"error"` with its default options, by their names without the plugin's
 * `jsdoc/` prefix. It uses none of the plugin's presets. `JSDOC_RULES` apply to `ALL_FILES`: DOC-01 (`check-param-names`),
 * DOC-02 (`check-tag-names`) and DOC-03 (`empty-tags`). Oxlint's native `jsdoc` plugin runs DOC-02 and DOC-03 under the same
 * names, and has no `check-param-names`.
 */
export const JSDOC_RULES = ["check-param-names", "check-tag-names", "empty-tags"] as const;

/**
 * DOC-04 (`no-types`), on `TS_FILES` only: in TypeScript a `{type}` in a doc comment repeats the signature, while in JavaScript
 * it is the only type information. Oxlint has no `jsdoc/no-types`.
 */
export const JSDOC_TS_RULES = ["no-types"] as const;

/** The `jsdoc` rules Oxlint's native `jsdoc` plugin runs, under the same names. */
export const OXLINT_JSDOC_RULES = ["check-tag-names", "empty-tags"] as const;

/**
 * The `jsdoc` config's own rule, DOC-05 (`jsdoc-names-every-parameter`), a `syntax` rule of this plugin, on `ALL_FILES`. Oxlint
 * loads it through `jsPlugins`, as it loads the `node` config's rules.
 */
export const JSDOC_SYNTAX_RULES = ["jsdoc-names-every-parameter"] as const;

/** The files `react` and the `react/` rules of `react-extended` apply to. */
export const REACT_FILES = ["**/*.{jsx,tsx}"];
/** The files the hooks rules apply to: `REACT_FILES`, and a custom hook in a `.js` or `.ts` file such as `useChecked.ts`. */
export const REACT_HOOK_FILES = [...REACT_FILES, "**/use*.{js,ts}"];
/** The TypeScript files among them, which ESLint parses with typescript-eslint's parser. */
export const REACT_TS_FILES = ["**/*.tsx"];
export const REACT_HOOK_TS_FILES = [...REACT_TS_FILES, "**/use*.ts"];
