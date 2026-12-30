`filename-matches-module` counts every name an exported pattern declares. A file with `export const { parse, print } = tools;` has two exports and is not reported. One with only `export const { ledger } = books;` has one, and is reported when its name shares no word with `ledger`.

Acceptance:

```bash
set -euo pipefail
pnpm run build
npx rstest run src/rules/files/filename-matches-module.test.ts test/catalog.test.ts test/readme.test.ts
npx tsc --noEmit -p tsconfig.json
npx eslint .
```
