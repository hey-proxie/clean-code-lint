---
"@hey-proxie/clean-code-lint": minor
---

A new rule in `typescript`, for ESLint and Oxlint: `ts-no-null-and-undefined` reports a type that allows both `null` and `undefined`, as `string | null | undefined` or as an optional field or parameter that allows `null`. It has no fix.

A new config for ESLint, `recommended-extended-type-checked`: `recommended-extended` with type information, and with `unicorn/prefer-default-parameters`, which is no longer in `recommended-extended`. Without type information that rule asked for a default parameter where the value may be `null`, which a default does not replace.
