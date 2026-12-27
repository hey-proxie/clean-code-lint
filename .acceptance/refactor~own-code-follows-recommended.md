The package's own code follows the preset it publishes, so there is no record of old reports left, and no report is switched off to get there.

Acceptance:

```bash
set -euo pipefail
pnpm install --frozen-lockfile
test ! -e eslint-suppressions.json
npx tsc --noEmit -p tsconfig.json
npx eslint .
pnpm run build
pnpm exec rstest run
```
