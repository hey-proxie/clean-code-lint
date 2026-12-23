`no-number-series-paths` is in `recommended` and reports files and directories that are numbered pieces, under ESLint and Oxlint, and nothing whose digits mean something.

Acceptance:
```bash
set -euo pipefail
pnpm install --frozen-lockfile
pnpm run build
pnpm run typecheck
pnpm run lint
grep -q '"no-number-series-paths"' src/configs.ts
test -f docs/rules/no-number-series-paths.md
pnpm exec rstest run src/rules/no-number-series
pnpm exec rstest run
```
