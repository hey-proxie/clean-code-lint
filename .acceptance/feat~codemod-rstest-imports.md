The command has a fifth codemod, `rstest-imports`, for a project whose tests rstest runs but import `node:test`. It takes the functions from `@rstest/core`, with `beforeAll` and `afterAll` for `before` and `after`, and writes the `skip` option as `test.skip` or `test.skipIf(…)`, because rstest does not read that option and would run the test.

A file is changed whole or not at all. It leaves and lists a file where the change would cause a type error, one that takes a name rstest does not have or loads `node:test` in another way, and one that keeps `skip`, `todo` or `only` in a variable. Files named with `--except` are left and not listed. `test/rstest-imports-codemod.test.ts` runs the built command on small projects.

Acceptance:

```bash
set -euo pipefail
pnpm run build
pnpm exec rstest run
npx tsc --noEmit -p tsconfig.json
npx eslint .
node dist/cli.mjs --help | grep -q 'rstest-imports'
```
