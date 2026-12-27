`ts-no-null-and-undefined` accepts an optional method that answers `null`, and still reports an optional field or parameter that allows it.

Acceptance:

```bash
set -euo pipefail
pnpm exec rstest run src/rules/typescript/ts-no-null-and-undefined.test.ts
```
