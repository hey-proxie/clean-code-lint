`ts-no-nullable-type-alias` reports an exported type that is a union with `null` or `undefined`, whether it is exported where it is declared or in a list. It does not report `Agent | null` where a value is declared, taken or answered, a `null` further inside the type, or a type that stays in its file. It is part of `typescript`, and so of `recommended`, under ESLint and Oxlint. A project that has such types gets new reports. The test file's own `Trigger` was one, and is mended.

Acceptance:

```bash
set -euo pipefail
pnpm run build
npx rstest run src/rules/typescript/ts-no-nullable-type-alias.test.ts test/typescript-config.test.ts test/catalog.test.ts test/readme.test.ts
npx tsc --noEmit -p tsconfig.json
npx eslint .
```
