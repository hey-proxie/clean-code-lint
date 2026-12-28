/**
 * The rules of the opt-in `css`, `json`, `html` and `markdown` configs, by their entry in `docs/catalog-files.md`, which also says why every
 * other rule of the four plugins is left out. The configs are for ESLint only: Oxlint does not lint these files.
 */
import { UNICORN_SETTINGS } from "./unicorn-rules.ts";

export const CSS_RULES = {
  /** The browser understands it */
  "CSS-01": [
    "css/no-invalid-properties",
    "css/no-invalid-at-rules",
    "css/no-invalid-at-rule-placement",
    "css/no-invalid-named-grid-areas",
    "css/no-unmatchable-selectors",
    "css/font-family-fallbacks",
    "unicorn/no-conflicting-constraints",
  ],
  /** Nothing is written for nothing */
  "CSS-02": [
    "css/no-duplicate-imports",
    "css/no-duplicate-keyframe-selectors",
    "css/no-empty-blocks",
    "unicorn/no-shorthand-property-overrides",
  ],
  /** A change stays where it is made */
  "CSS-03": [
    "css/no-important",
    "unicorn/no-transition-all",
  ],
  /** Names say what they mean */
  "CSS-04": [
    "unicorn/name-replacements",
    "unicorn/consistent-compound-words",
  ],
} as const;

export const JSON_RULES = {
  /** Every reader gets the same value */
  "JSN-01": [
    "json/no-duplicate-keys",
    "json/no-empty-keys",
    "json/no-unnormalized-keys",
    "json/no-unsafe-values",
    "json/top-level-interop",
  ],
} as const;

export const HTML_RULES = {
  /** The page is valid */
  "HTM-01": [
    "html/require-doctype",
    "html/require-lang",
    "html/require-title",
    "html/require-meta-charset",
    "html/require-closing-tags",
    "html/require-li-container",
    "html/no-duplicate-id",
    "html/no-duplicate-attrs",
    "html/no-duplicate-in-head",
    "html/no-invalid-attr-value",
    "html/no-invalid-entity",
    "html/no-ineffective-attrs",
    "html/no-obsolete-tags",
    "html/no-obsolete-attrs",
    "unicorn/no-conflicting-constraints",
    "unicorn/no-invalid-file-input-accept",
  ],
  /** Everyone can use it */
  "HTM-02": [
    "html/require-img-alt",
    "html/require-input-label",
    "html/require-button-type",
    "html/require-frame-title",
    "html/require-details-summary",
    "html/no-abstract-roles",
    "html/no-invalid-role",
    "html/no-redundant-role",
    "html/no-aria-hidden-body",
    "html/no-aria-hidden-on-focusable",
    "html/no-positive-tabindex",
    "html/no-non-scalable-viewport",
    "html/no-nested-interactive",
    "html/no-heading-inside-button",
    "html/no-skip-heading-levels",
    "html/no-empty-headings",
    "html/no-accesskey-attrs",
  ],
  /** It is as safe as it looks */
  "HTM-03": [
    "html/no-target-blank",
    "html/prefer-https",
    "unicorn/no-ineffective-csp-directives",
    "unicorn/no-invalid-integrity",
  ],
  /** It reads clearly */
  "HTM-04": [
    "html/no-duplicate-class",
    "html/no-inline-styles",
    "html/css-no-empty-blocks",
    "html/no-script-style-type",
    "unicorn/prefer-named-character-references",
  ],
} as const;

/**
 * The settings that differ from the plugins' defaults, by rule. `css/no-invalid-properties` reads one file, so it cannot know a
 * custom property that another file defines.
 */
export const MARKDOWN_RULES = {
  /** Every link and heading leads somewhere */
  "MDN-01": [
    "markdown/no-duplicate-definitions",
    "markdown/no-empty-definitions",
    "markdown/no-empty-links",
    "markdown/no-invalid-label-refs",
    "markdown/no-missing-label-refs",
    "markdown/no-missing-link-fragments",
    "markdown/no-reference-like-urls",
    "markdown/no-reversed-media-syntax",
    "markdown/no-unused-definitions",
    "unicorn/no-javascript-url",
  ],
  /** Everyone can read it */
  "MDN-02": [
    "markdown/heading-increment",
    "markdown/no-empty-images",
    "markdown/no-multiple-h1",
    "markdown/require-alt-text",
    "unicorn/no-empty-link-text",
  ],
  /** It shows what was meant */
  "MDN-03": [
    "markdown/fenced-code-language",
    "markdown/no-missing-atx-heading-space",
    "markdown/no-space-in-emphasis",
    "markdown/table-column-count",
  ],
} as const;

export const FILE_RULE_SETTINGS: Record<string, unknown> = {
  "css/no-invalid-properties": ["error", { allowUnknownVariables: true }],
  "unicorn/name-replacements": UNICORN_SETTINGS["name-replacements"],
};

/** JSON files that are read with comments and trailing commas. */
export const JSON_WITH_COMMENTS_FILES = ["**/*.jsonc", "**/tsconfig*.json", "**/jsconfig*.json", "**/.vscode/*.json"];

/** `package.json` has a config of its own, and npm writes `package-lock.json`, which has an empty key. */
export const JSON_FILES_LEFT_ALONE = ["**/package.json", "**/package-lock.json"];
