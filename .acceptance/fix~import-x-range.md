The package accepts `eslint-plugin-import-x` 4.20.4 and is tested with it. Its own installs take no release less than a day old, except of the packages named in `minimumReleaseAgeExclude`: our own two scopes, and any that is added there for an urgent fix.

Acceptance:

```bash
set -euo pipefail
pnpm install --frozen-lockfile
grep -q '^minimumReleaseAge: 1440$' pnpm-workspace.yaml
grep -q 'eslint-plugin-import-x@4.20.4:' pnpm-lock.yaml
pnpm run build
npx rstest run test/package.test.ts test/basic-rules.test.ts
```
