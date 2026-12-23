---
"@hey-proxie/clean-code-lint": minor
---

Two new rules about file names, for ESLint and Oxlint, in no config: turn them on by name. `no-vague-paths` reports a file or directory called only `utils`, `helpers`, `misc`, `common` or the like, and its `words` option replaces the list. `filename-matches-module` reports a file when no word of its name, or of its directory's, is in anything it exports, and its `ignore` option takes patterns for names to allow. Neither has a fix, and no config changes.
