---
"@hey-proxie/clean-code-lint": minor
---

Two new rules about file names in `recommended`, for ESLint and Oxlint. `no-vague-paths` reports a file or directory called only `utils`, `helpers`, `misc`, `common` or the like, and its `words` option replaces the list. `filename-matches-module` reports a file with one main export when the two names share no word; its `ignore` option takes patterns for names to allow, and `severalExports` also checks files with more exports. Neither has a fix.
