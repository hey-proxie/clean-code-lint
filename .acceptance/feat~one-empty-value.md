`typescript` reports a type that allows both `null` and `undefined`, and `recommended-extended-type-checked` runs `prefer-default-parameters` with type information.

- `src/rules/typescript/ts-no-null-and-undefined.test.ts` covers the rule under ESLint and Oxlint.
- `test/recommended-extended.test.ts` runs the README's typed setup on a value that may be `null`, which it leaves alone, and on one that may be left out, which it reports.
- `test/typescript-config.test.ts` runs the README's `typescript` setups on a fixture with `string | null | undefined`.

Acceptance:
```bash
set -euo pipefail
pnpm install --frozen-lockfile
pnpm run build
pnpm run typecheck
pnpm run lint
pnpm exec rstest run
```
