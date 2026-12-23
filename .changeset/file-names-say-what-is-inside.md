---
"@hey-proxie/clean-code-lint": minor
---

Two new rules about file names, for ESLint and Oxlint. `no-vague-paths`, in `recommended`, reports a file or directory called only `utils`, `helpers`, `misc`, `common` or the like, and its `words` option replaces the list. `filename-matches-module`, in no config, reports a file when no word of its name, or of its directory's, is in anything it exports, and its `ignore` option takes patterns for names to allow. Turn it on by name. Neither has a fix.
