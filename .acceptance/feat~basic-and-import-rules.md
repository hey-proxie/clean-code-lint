`recommended` turns on the basic rules of ESLint and typescript-eslint that `docs/catalog-basics.md` lists, for the files and linters its tables name: both linters, except `no-octal` and `no-dupe-args`, which Oxlint does not have, and JavaScript only for the rules that TypeScript's compiler repeats. `max-lines` is 200, and this package's own code follows all of them.

Acceptance:

```bash
set -euo pipefail
pnpm run build
npx rstest run test/basic-rules.test.ts test/configs.test.ts test/catalog.test.ts test/language-catalogs.test.ts test/readme.test.ts test/typescript-config.test.ts
npx tsc --noEmit -p tsconfig.json
npx eslint .
```
