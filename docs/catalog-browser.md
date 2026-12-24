# Catalog: the `browser` config, code that uses the DOM

This catalog is the specification for the opt-in `browser` config. It takes the rules of `eslint-plugin-unicorn` that are about the browser's own APIs, so a project that only runs on Node never sees them ([ADR 0006](adr/0006-unicorn-rules-by-principle-and-language.md)). It applies to every JavaScript and TypeScript file, and stacks on `recommended`: `[...recommended, ...browser]`.

Every rule is `"error"` with the plugin's defaults, listed one by one. The rules read names and syntax, not types, so a method of the same name on an object that is not from the DOM can be reported too: `prefer-dom-node-text-content` reports Playwright's `locator.innerText()`.

`eslint-plugin-unicorn` is an optional peer dependency. Under Oxlint it is loaded through `jsPlugins` as `unicorn-js`.

## Entries

### BRW-01 · An event listener does what it says

A listener that is never removed, or a `preventDefault()` that comes too late, fails without an error.

| Rule | What it checks |
| --- | --- |
| `unicorn/no-invalid-remove-event-listener` | Prevent calling `EventTarget#removeEventListener()` with the result of an expression. |
| `unicorn/no-late-current-target-access` | Disallow accessing `event.currentTarget` after the synchronous event dispatch has finished. |
| `unicorn/no-late-event-control` | Disallow event-control method calls after the synchronous event dispatch has finished. |
| `unicorn/no-prevent-default-in-passive-listener` | Disallow ineffective `preventDefault()` calls in passive event listeners. |
| `unicorn/prefer-add-event-listener` | Prefer `.addEventListener()` and `.removeEventListener()` over `on`-functions. |
| `unicorn/prefer-add-event-listener-options` | Prefer an options object over a boolean in `.addEventListener()`. |
| `unicorn/prefer-keyboard-event-key` | Prefer `KeyboardEvent#key` over deprecated keyboard event properties. |

### BRW-02 · The browser gets values it accepts

The DOM takes most values as plain text. It throws on a wrong one, or ignores it, only when the page runs.

| Rule | What it checks |
| --- | --- |
| `unicorn/no-incorrect-query-selector` | Disallow incorrect `querySelector()` and `querySelectorAll()` usage. |
| `unicorn/no-invalid-boolean-attribute-value` | Disallow invalid values for HTML boolean attributes. |
| `unicorn/no-invalid-dom-token` | Disallow invalid DOM tokens. |
| `unicorn/no-invalid-file-input-accept` | Disallow invalid `accept` values on file inputs. |
| `unicorn/no-invalid-style-set-property` | Disallow invalid arguments to `CSSStyleDeclaration#setProperty()`. |
| `unicorn/no-selector-as-dom-name` | Disallow selector syntax in DOM names. |
| `unicorn/require-css-escape` | Require `CSS.escape()` for interpolated values in CSS selectors. |

### BRW-03 · Nothing untrusted gets in or out

HTML built from text can run a script, and a message with no target origin can reach any site.

| Rule | What it checks |
| --- | --- |
| `unicorn/no-document-cookie` | Do not use `document.cookie` directly. |
| `unicorn/no-unsafe-dom-html` | Disallow unsafe DOM HTML APIs. |
| `unicorn/require-post-message-target-origin` | Enforce using the `targetOrigin` argument with `window.postMessage()`. |

### BRW-04 · Say it with the DOM's own words

One call that names the intent reads better than the steps that add up to it.

| Rule | What it checks |
| --- | --- |
| `unicorn/better-dom-traversing` | Prefer better DOM traversal APIs. |
| `unicorn/dom-node-dataset` | Enforce consistent style for DOM element dataset access. |
| `unicorn/prefer-blob-reading-methods` | Prefer `Blob#arrayBuffer()` over `FileReader#readAsArrayBuffer(…)` and `Blob#text()` over `FileReader#readAsText(…)`. |
| `unicorn/prefer-classlist-toggle` | Prefer using `Element#classList.toggle()` to toggle class names. |
| `unicorn/prefer-dom-node-append` | Prefer `Element#append()` over `Node#appendChild()`. |
| `unicorn/prefer-dom-node-remove` | Prefer `childNode.remove()` over `parentNode.removeChild(childNode)`. |
| `unicorn/prefer-dom-node-replace-children` | Prefer `.replaceChildren()` when replacing DOM children. |
| `unicorn/prefer-dom-node-text-content` | Prefer `.textContent` over `.innerText`. |
| `unicorn/prefer-location-assign` | Prefer `location.assign()` over assigning to `location.href`. |
| `unicorn/prefer-modern-dom-apis` | Prefer modern DOM APIs. |
| `unicorn/prefer-scoped-selector` | Prefer `:scope` when using element query selector methods. |
| `unicorn/prefer-toggle-attribute` | Prefer using `Element#toggleAttribute()` to toggle attributes. |

### BRW-05 · No needless work

Work the browser does not need is code the reader does not need either.

| Rule | What it checks |
| --- | --- |
| `unicorn/no-blob-to-file` | Disallow unnecessary `Blob` to `File` conversion. |
| `unicorn/no-canvas-to-image` | Prefer drawing canvases directly instead of converting them to images. |
| `unicorn/prefer-observer-apis` | Prefer observer APIs over resize and scroll listeners with layout reads. |
| `unicorn/prefer-path2d` | Prefer `Path2D` for repeatedly drawn canvas paths. |
| `unicorn/require-passive-events` | Require passive event listeners for high-frequency events. |

## Left out

[`docs/catalog-recommended-extended.md`](catalog-recommended-extended.md#for-other-configs) places every rule of the plugin, with the reason for each one left out.
