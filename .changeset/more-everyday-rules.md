---
"@hey-proxie/clean-code-lint": minor
---

`recommended` has nine more rules, in ESLint and Oxlint. `import-x/no-cycle` reports files that import each other in a circle. From `eslint-plugin-unicorn`: `custom-error-definition`, `no-caught-error-message-rewrite`, `no-missing-local-resource`, `no-process-exit`, `no-repeated-call-wrappers`, `no-unused-properties`, `no-useless-else` and `prefer-switch`. `no-useless-else` takes the place of `no-else-return`, and also sees an `else` after `throw`, `break` and `continue`.

A function of `node:path` may now be imported by its name, and `max-files-per-directory` no longer counts what tests share (`*.test.support.ts`).
