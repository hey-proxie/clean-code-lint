`no-container-in-name` accepts a boolean named as a question (`isList`), and `predicate-returns-boolean` accepts a member whose name the object's own type declares. A name that is wrong for another reason is still reported.

Acceptance:
```bash
set -euo pipefail
pnpm install --frozen-lockfile
pnpm exec rstest run src/rules/names/no-container-in-name.test.ts src/rules/names/predicate-returns-boolean.test.ts
pnpm run typecheck
pnpm run lint
```
