---
"@hey-proxie/clean-code-lint": patch
---

`filename-matches-module` counts every name of `export const { a, b } = …`. It took such a file for one with no exports, or for one with a single export when another stood beside it.
