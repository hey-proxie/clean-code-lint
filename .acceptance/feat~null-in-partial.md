`ts-no-null-and-undefined` reports a field that allows `null` in an object type written inside `Partial<…>`, also through `Readonly`, and a mapped type marked `?` that allows `null`. It does not report `Partial` of a named type.

Acceptance:

```bash
set -euo pipefail
pnpm run build
npx rstest run src/rules/typescript/ts-no-null-and-undefined.test.ts test/catalog.test.ts test/readme.test.ts
npx tsc --noEmit -p tsconfig.json
npx eslint .
```
