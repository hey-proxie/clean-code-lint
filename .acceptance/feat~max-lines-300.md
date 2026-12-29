`max-lines` is 300 in `recommended` and 500 in test files, under both linters, and the README and the catalog say so.

Acceptance:

```bash
set -euo pipefail
pnpm run build
npx rstest run test/configs.test.ts test/catalog.test.ts test/readme.test.ts test/setup.test.ts
npx tsc --noEmit -p tsconfig.json
npx eslint .
```
