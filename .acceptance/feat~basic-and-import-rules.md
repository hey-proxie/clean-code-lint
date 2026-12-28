`recommended` turns on the basic rules of ESLint and typescript-eslint in both linters, each listed in `docs/catalog-basics.md`, `max-lines` is 200, and this package's own code follows them.

Acceptance:

```bash
set -euo pipefail
pnpm run build
npx rstest run test/basic-rules.test.ts test/configs.test.ts test/catalog.test.ts test/language-catalogs.test.ts test/readme.test.ts test/typescript-config.test.ts
npx tsc --noEmit -p tsconfig.json
npx eslint .
```
