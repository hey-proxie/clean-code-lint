`recommended` turns on `simple-import-sort`, `import-x/extensions`, `require-description` and the 19 rules of EXT-12 in both linters, each listed in its catalog, and this package's own code follows them with no ignore comment.

Acceptance:

```bash
set -euo pipefail
pnpm run build
npx rstest run test/basic-rules.test.ts test/unicorn-rules.test.ts test/unicorn-catalog.test.ts test/readme.test.ts test/package.test.ts test/regression.test.ts
npx tsc --noEmit -p tsconfig.json
npx eslint .
! git grep -nE '^\s*// eslint-disable' -- 'src/*.ts' 'test/*.ts' ':!test/fixtures'
```
