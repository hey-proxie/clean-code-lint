The command has a third codemod, `array-sorting`, for `unicorn/no-array-sort` and `unicorn/require-array-sort-compare`. It turns `sort()` of an array nothing else can see into `toSorted()`, and with `--compare` passes a function that gives texts the order they have now. `test/array-sorting-codemod.test.ts` runs the built command on small projects and has TypeScript check each result.

Acceptance:

```bash
set -euo pipefail
pnpm run build
npx rstest run test/array-sorting-codemod.test.ts test/full-names-codemod.test.ts test/move-types-codemod.test.ts test/readme.test.ts
npx tsc --noEmit -p tsconfig.json
npx eslint .
node dist/cli.mjs --help | grep -q 'array-sorting'
```
