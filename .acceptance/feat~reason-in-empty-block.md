`ai-no-inline-comments` accepts a comment in a block with no statement, where ESLint's `no-empty` asks for one, and still reports a comment beside code or in an empty function body. `src/rules/ai/ai-no-inline-comments.test.ts` covers both, under ESLint and Oxlint.

Acceptance:
```bash
set -euo pipefail
pnpm install --frozen-lockfile
pnpm run build
pnpm run typecheck
pnpm run lint
pnpm exec rstest run
```
