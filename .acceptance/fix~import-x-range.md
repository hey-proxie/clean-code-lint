The package accepts `eslint-plugin-import-x` 4.20.4, is tested with it, and its own installs take no release less than a day old.

Acceptance:

```bash
set -euo pipefail
pnpm install --frozen-lockfile
grep -q '^minimumReleaseAge: 1440$' pnpm-workspace.yaml
grep -q 'eslint-plugin-import-x@4.20.4:' pnpm-lock.yaml
pnpm run build
npx rstest run test/package.test.ts test/basic-rules.test.ts
```
