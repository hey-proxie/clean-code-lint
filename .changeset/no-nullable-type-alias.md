---
"@hey-proxie/clean-code-lint": minor
---

A new rule in `typescript`, for ESLint and Oxlint: `ts-no-nullable-type-alias` reports an exported type that is a union with `null` or `undefined`, as `export type Roster = Agent[] | null`. The empty case is given a name instead, or `| null` is written where the value can be missing. It has no fix.
