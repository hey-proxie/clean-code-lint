---
"@hey-proxie/clean-code-lint": minor
---

`recommended` now has the basic rules of ESLint and typescript-eslint, for both linters. They were missing, and nothing said to add them. Among them are `no-explicit-any`, `no-non-null-assertion` and `triple-slash-reference`, which move there from `typescript-extended`, `no-duplicate-imports`, `consistent-type-imports` and `preserve-caught-error`. `docs/catalog-basics.md` lists each one with its reason.

`max-lines` is 300, not 500. It stays at 500 in test files.
