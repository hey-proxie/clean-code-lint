---
"@hey-proxie/clean-code-lint": minor
---

Adds the codemod `full-names`: `npx @hey-proxie/clean-code-lint codemod full-names` writes the names `unicorn/name-replacements` reports in full. Where the rule offers two names, such as `error` and `event` for `e`, it picks the one that fits the type of the value, and leaves the name when the type does not say.
