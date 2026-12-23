---
"eslint-plugin-clean-code-book": minor
---

A new rule in `recommended`, for ESLint and Oxlint: `no-number-series-paths` reports files and directories that are numbered pieces (`gh-ledger-m2.ts`, `linear-part2.test.ts`, `part3/`), because the number says nothing about what is inside. Terms with digits (`sha256`), versions, dates, ids and leading numbers are left alone, and the `ignore` option takes patterns for names to allow. It has no fix.
