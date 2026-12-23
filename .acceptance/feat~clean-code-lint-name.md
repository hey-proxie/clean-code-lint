The package is `@hey-proxie/clean-code-lint`, its rules are `clean-code/<rule>` in ESLint and Oxlint, and no rule behaves differently.

Acceptance:
```bash
set -euo pipefail
pnpm install --frozen-lockfile
pnpm run build
test "$(node -p 'require("./package.json").name')" = "@hey-proxie/clean-code-lint"
# The old name is left in history only: the ADRs, the acceptance files and the catalogue's record of what the owner approved.
test "$(git grep -n clean-code-book -- . ':!docs/adr' ':!.acceptance' | wc -l)" -eq 1
pnpm run typecheck
pnpm run lint
pnpm exec rstest run
```
