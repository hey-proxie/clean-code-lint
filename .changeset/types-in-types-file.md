---
"@hey-proxie/clean-code-lint": minor
---

A new rule in `typescript`, for ESLint and Oxlint: `ts-types-in-types-file` reports a type defined among code, whether it is an `interface` or `type` declaration or a shape written inside a signature, a variable or an assertion. Types go in `<name>.types.ts`, a directory's `index.types.ts`, or the project's shared `types.ts` or `types/`. It leaves alone uses of named types (unions, arrays, generics), a type made with `typeof` from a value of the same file, `declare global` and `declare module "…"`. It has no fix. A `.types.ts` file no longer counts towards `max-files-per-directory`.
