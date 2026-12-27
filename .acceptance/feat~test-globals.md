`unicorn/no-global-object-property-assignment` is off in test files, in both linters' `recommended`, and still reports in other code.

Acceptance:

```bash
set -euo pipefail
pnpm run build
npx rstest run test/unicorn-rules.test.ts test/setup.test.ts test/readme.test.ts
npx tsc --noEmit -p tsconfig.json
```
