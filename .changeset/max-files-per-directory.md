---
"@hey-proxie/clean-code-lint": minor
---

A new rule in `recommended`, for ESLint and Oxlint: `max-files-per-directory` reports a directory with more than 20 code files directly in it, once, on the first of them. Tests, fixtures, stories, declarations and configuration files do not count. `max` sets the limit and `ignore` takes patterns for directories to leave alone. It has no fix.
