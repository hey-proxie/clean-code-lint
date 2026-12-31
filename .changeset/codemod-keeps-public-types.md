---
"@hey-proxie/clean-code-lint": patch
---

The codemod `move-types` no longer takes types out of what a package offers: a file that `package.json` names as an entry keeps exporting the types that leave it.
