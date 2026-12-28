# Catalog: the `css`, `json`, `html` and `markdown` configs

This catalog is the specification for four opt-in configs, one for each kind of file. They take the rules of that language's own ESLint plugin, and the rules of `eslint-plugin-unicorn` that are about it ([ADR 0006](adr/0006-unicorn-rules-by-principle-and-language.md)). Each language's plugin is an optional peer dependency, and `eslint-plugin-unicorn` is a dependency of this package.

| Config | Files | Plugins |
| --- | --- | --- |
| `css` | `.css` | `@eslint/css`, `eslint-plugin-unicorn` |
| `json` | `.json`, `.jsonc`, `.json5` | `@eslint/json` |
| `html` | `.html` | `@html-eslint/eslint-plugin`, `eslint-plugin-unicorn` |
| `markdown` | `.md` | `@eslint/markdown`, `eslint-plugin-unicorn` |

Rules are listed one by one, and no preset is used. The configs are for ESLint only, because Oxlint does not lint these files.

`json` leaves `package.json` to the `package-json` config, and leaves `package-lock.json` alone. It reads `tsconfig*.json`, `jsconfig*.json` and the files in `.vscode` with comments and trailing commas, as the programs that own them do.

## Settings

| Rule | Setting | Why |
| --- | --- | --- |
| `css/no-invalid-properties` | `allowUnknownVariables: true` | It reads one file, so it cannot know a custom property that another file defines. |
| `unicorn/name-replacements` | the same as in `recommended` | One list of names for the whole project. |

## Entries

### CSS-01 · The browser understands it

A browser skips a property, a value or a query it does not understand, and says nothing.

| Rule | What it checks |
| --- | --- |
| `css/no-invalid-properties` | Disallow invalid properties. |
| `css/no-invalid-at-rules` | Disallow invalid at-rules. |
| `css/no-invalid-at-rule-placement` | Disallow invalid placement of at-rules. |
| `css/no-invalid-named-grid-areas` | Disallow invalid named grid areas. |
| `css/no-unmatchable-selectors` | Disallow unmatchable selectors. |
| `css/font-family-fallbacks` | Enforce use of fallback fonts and a generic font last. |
| `unicorn/no-conflicting-constraints` | Disallow conflicting CSS query and HTML form constraints. |

### CSS-02 · Nothing is written for nothing

A second copy, an empty block or a value that the next line resets leaves the reader to work out which one counts.

| Rule | What it checks |
| --- | --- |
| `css/no-duplicate-imports` | Disallow duplicate @import rules. |
| `css/no-duplicate-keyframe-selectors` | Disallow duplicate selectors within keyframe blocks. |
| `css/no-empty-blocks` | Disallow empty blocks. |
| `unicorn/no-shorthand-property-overrides` | Disallow shorthand properties that override related longhand properties. |

### CSS-03 · A change stays where it is made

`!important` beats rules in other files, and `transition: all` animates properties added later.

| Rule | What it checks |
| --- | --- |
| `css/no-important` | Disallow !important flags. |
| `unicorn/no-transition-all` | Disallow `all` as a transition property. |

### CSS-04 · Names say what they mean

A class or a custom property is a name like any other (EXT-01).

| Rule | What it checks |
| --- | --- |
| `unicorn/name-replacements` | Enforce replacements for variable, property, and filenames. |
| `unicorn/consistent-compound-words` | Enforce consistent spelling of compound words in identifiers. |

### JSN-01 · Every reader gets the same value

Two programs can read these differently, or drop a value without an error.

| Rule | What it checks |
| --- | --- |
| `json/no-duplicate-keys` | Disallow duplicate keys in JSON objects. |
| `json/no-empty-keys` | Disallow empty keys in JSON objects. |
| `json/no-unnormalized-keys` | Disallow JSON keys that are not normalized. |
| `json/no-unsafe-values` | Disallow JSON values that are unsafe for interchange. |
| `json/top-level-interop` | Require the JSON top-level value to be an array or object. |

### HTM-01 · The page is valid

A browser repairs or ignores what is wrong, and each one may do it differently.

| Rule | What it checks |
| --- | --- |
| `html/require-doctype` | Require `<!DOCTYPE HTML>` in HTML. |
| `html/require-lang` | Require `lang` attribute on `<html>` tag. |
| `html/require-title` | Require `<title>` in the `<head>`. |
| `html/require-meta-charset` | Enforce use of `<meta charset="...">` in `<head>`. |
| `html/require-closing-tags` | Require closing tags. |
| `html/require-li-container` | Enforce `<li>` to be in `<ul>`, `<ol>` or `<menu>`. |
| `html/no-duplicate-id` | Disallow duplicate id attributes. |
| `html/no-duplicate-attrs` | Disallow duplicate attributes. |
| `html/no-duplicate-in-head` | Disallow duplicate tags in `<head>`. |
| `html/no-invalid-attr-value` | Disallow invalid attribute values according to HTML standards. |
| `html/no-invalid-entity` | Disallows the use of invalid HTML entities. |
| `html/no-ineffective-attrs` | Disallow HTML attributes that have no effect in their context. |
| `html/no-obsolete-tags` | Disallow use of obsolete elements in HTML5. |
| `html/no-obsolete-attrs` | Disallow use of obsolete attributes in HTML5. |
| `unicorn/no-conflicting-constraints` | Disallow conflicting CSS query and HTML form constraints. |
| `unicorn/no-invalid-file-input-accept` | Disallow invalid `accept` values on file inputs. |

### HTM-02 · Everyone can use it

These stop someone who uses a keyboard, a screen reader or a larger text size.

| Rule | What it checks |
| --- | --- |
| `html/require-img-alt` | Require `alt` attribute on `<img>` tag. |
| `html/require-input-label` | Enforces use of label for form elements(`input`, `textarea`, `select`). |
| `html/require-button-type` | Require use of the button element with a valid type attribute. |
| `html/require-frame-title` | Require `title` in `<frame>`, `<iframe>`. |
| `html/require-details-summary` | Require `<details>` elements to have a `<summary>` as their first child element. |
| `html/no-abstract-roles` | Disallow use of abstract roles. |
| `html/no-invalid-role` | Disallows use of invalid role. |
| `html/no-redundant-role` | Disallow redundant role attributes that match the element's implicit role. |
| `html/no-aria-hidden-body` | Disallow use of aria-hidden attributes on the `body` element. |
| `html/no-aria-hidden-on-focusable` | Disallow aria-hidden="true" on focusable elements. |
| `html/no-positive-tabindex` | Disallow use of positive `tabindex`. |
| `html/no-non-scalable-viewport` | Disallow use of `user-scalable=no` in `<meta name="viewport">`. |
| `html/no-nested-interactive` | Disallows nested interactive elements. |
| `html/no-heading-inside-button` | Disallows the use of heading elements inside <button>. |
| `html/no-skip-heading-levels` | Disallow skipping heading levels. |
| `html/no-empty-headings` | Disallow empty or inaccessible headings. |
| `html/no-accesskey-attrs` | Disallow use of accesskey attribute. |

### HTM-03 · It is as safe as it looks

A wrong policy or hash protects nothing, and nothing says so.

| Rule | What it checks |
| --- | --- |
| `html/no-target-blank` | Disallow usage of unsafe `target='_blank'`. |
| `html/prefer-https` | Prefer to use HTTPS for embedded resources. |
| `unicorn/no-ineffective-csp-directives` | Disallow ineffective CSP directives in `<meta>` elements. |
| `unicorn/no-invalid-integrity` | Disallow invalid subresource integrity metadata. |

### HTM-04 · It reads clearly

Markup says what the page is. Style and shorthand belong elsewhere.

| Rule | What it checks |
| --- | --- |
| `html/no-duplicate-class` | Disallow duplicate class names. |
| `html/no-inline-styles` | Disallow using inline style. |
| `html/css-no-empty-blocks` | Disallows empty CSS blocks in `<style>` tags. |
| `html/no-script-style-type` | Enforce to omit type attributes for style sheets and scripts. |
| `unicorn/prefer-named-character-references` | Prefer named character references over numeric references. |

### MDN-01 · Every link and heading leads somewhere

A broken link shows as plain text or goes nowhere, and only the reader who needs it finds out.

| Rule | What it checks |
| --- | --- |
| `markdown/no-duplicate-definitions` | Disallow duplicate definitions. |
| `markdown/no-empty-definitions` | Disallow empty definitions. |
| `markdown/no-empty-links` | Disallow empty links. |
| `markdown/no-invalid-label-refs` | Disallow invalid label references. |
| `markdown/no-missing-label-refs` | Disallow missing label references. |
| `markdown/no-missing-link-fragments` | Disallow link fragments that do not reference valid headings. |
| `markdown/no-reference-like-urls` | Disallow URLs that match defined reference identifiers. |
| `markdown/no-reversed-media-syntax` | Disallow reversed link and image syntax. |
| `markdown/no-unused-definitions` | Disallow unused definitions. |
| `unicorn/no-javascript-url` | Disallow `javascript:` URLs in Markdown. |

### MDN-02 · Everyone can read it

A screen reader moves through a page by its headings, and reads an image's text and a link's text aloud.

| Rule | What it checks |
| --- | --- |
| `markdown/heading-increment` | Enforce heading levels increment by one. |
| `markdown/no-empty-images` | Disallow empty images. |
| `markdown/no-multiple-h1` | Disallow multiple H1 headings in the same document. |
| `markdown/require-alt-text` | Require alternative text for images. |
| `unicorn/no-empty-link-text` | Disallow empty link text in Markdown. |

### MDN-03 · It shows what was meant

Markdown has no errors: a heading without a space or a table row with too many cells is shown as something else, or cut off.

| Rule | What it checks |
| --- | --- |
| `markdown/fenced-code-language` | Require languages for fenced code blocks. |
| `markdown/no-missing-atx-heading-space` | Disallow headings without a space after the hash characters. |
| `markdown/no-space-in-emphasis` | Disallow spaces around emphasis markers. |
| `markdown/table-column-count` | Disallow data rows in a GitHub Flavored Markdown table from having more cells than the header row. |

`unicorn/name-replacements` and `unicorn/consistent-compound-words` report a class or a custom property and do not rename it, because other files use the name.

## Left out

| Rule | Why |
| --- | --- |
| `css/prefer-logical-properties` | It helps a page that is also read right to left. For any other it only changes the words. |
| `css/relative-font-units` | A project that sizes text with design tokens decides the unit there. |
| `css/selector-complexity` | It needs a list or a limit that only the project can give. |
| `css/use-baseline` | Which browsers a project supports is its own decision. |
| `css/use-layers` | Cascade layers are one way to order styles, not the only one. |
| `html/attrs-newline` | Layout, which a formatter sets. |
| `html/class-spacing` | Layout, which a formatter sets. |
| `html/element-newline` | Layout, which a formatter sets. |
| `html/head-order` | The order is about loading speed, and depends on what the page loads. |
| `html/id-naming-convention` | It needs a list or a limit that only the project can give. |
| `html/indent` | Layout, which a formatter sets. |
| `html/lowercase` | Layout, which a formatter sets. |
| `html/max-element-depth` | It needs a list or a limit that only the project can give. |
| `html/no-extra-spacing-tags` | Layout, which a formatter sets. |
| `html/no-extra-spacing-text` | Layout, which a formatter sets. |
| `html/no-multiple-empty-lines` | Layout, which a formatter sets. |
| `html/no-multiple-h1` | HTML allows more than one, and `html/no-skip-heading-levels` checks the levels. |
| `html/no-restricted-attr-values` | It needs a list or a limit that only the project can give. |
| `html/no-restricted-attrs` | It needs a list or a limit that only the project can give. |
| `html/no-restricted-tags` | It needs a list or a limit that only the project can give. |
| `html/no-trailing-spaces` | Layout, which a formatter sets. |
| `html/no-whitespace-only-children` | Layout, which a formatter sets. |
| `html/quotes` | Layout, which a formatter sets. |
| `html/require-attrs` | It needs a list or a limit that only the project can give. |
| `html/require-content` | It reports an element that a script fills in. |
| `html/require-explicit-size` | The size is often set in CSS. |
| `html/require-form-method` | A form that a script handles has no method. |
| `html/require-meta-description` | Only a page that is meant to be found needs it. |
| `html/require-meta-viewport` | A page that is never opened on a phone, such as an email or a report, does not need it. |
| `html/require-open-graph-protocol` | Only a page that is meant to be shared needs it. |
| `html/sort-attrs` | Layout, which a formatter sets. |
| `html/svg-require-viewbox` | An SVG that is never scaled does not need one. |
| `html/use-baseline` | Which browsers a project supports is its own decision. |
| `markdown/fenced-code-meta` | Metadata such as a title is for the site that shows the page. |
| `markdown/no-bare-urls` | GitHub turns a bare URL into a link. |
| `markdown/no-duplicate-headings` | A changelog has `Added` under every version. |
| `markdown/no-html` | GitHub's Markdown needs HTML for a folded section or a picture's size. |
| `json/sort-keys` | The order of keys often groups them by meaning. |
| `unicorn/comma-spacing` | Layout, which a formatter sets. |
| `unicorn/indent` | Layout, which a formatter sets. |
| `unicorn/key-name-casing` | The program that reads the file chooses its keys. |
| `unicorn/no-loss-of-precision` | `json/no-unsafe-values` reports the integers that change. |
