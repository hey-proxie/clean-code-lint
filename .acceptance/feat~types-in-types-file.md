`typescript` reports, under ESLint and Oxlint, a type defined outside a types file: an `interface` or `type` declaration, and an object, function, constructor or mapped type written where it is used. It does not report a use of types that have names (names, unions, arrays, tuples, generics), a type made with `typeof` from a value the same file declares, or what is in a `declare global` or a `declare module "…"`. This repository's own types follow the rule, with no suppressions.

Acceptance:
```bash
set -euo pipefail
pnpm install --frozen-lockfile
pnpm run build
pnpm run typecheck
pnpm run lint
pnpm exec rstest run
# `typescript` from the packed package, in a project with only ESLint and in one with only Oxlint.
packed="$(mktemp -d)" && npm pack --ignore-scripts --pack-destination "$packed" >/dev/null
for linter in eslint oxlint; do
  project="$(mktemp -d)" && cd "$project" && npm init -y >/dev/null && npm pkg set type=module && mkdir -p src/types
  echo 'export function report(body: string | null, run: (command: string) => number, deps: { retries?: number } = {}): { ok: boolean } { return { ok: run(body ?? "") === (deps.retries ?? 0) }; }' > src/report.ts
  # The exceptions: none of these is reported.
  { echo 'import type { Row } from "./invoice.types.ts";'; echo 'const SIZES = ["small", "large"] as const;'; echo 'export type Size = (typeof SIZES)[number];'
    echo 'export function first(rows: Row[], size: Size | null): Map<string, Row> { return new Map([[size ?? SIZES[0], rows[0]]]); }'
    echo 'declare global { interface Window { app: string } }'; } > src/first.ts
  for file in invoice.types.ts index.types.ts types/shared.ts; do echo 'export interface Row { id: number }' > "src/$file"; done
  if [ "$linter" = eslint ]; then
    npm install --no-audit --no-fund "$packed"/*.tgz eslint@10 typescript-eslint >/dev/null
    echo "import plugin from '@hey-proxie/clean-code-lint'; export default [...plugin.configs.recommended, ...plugin.configs.typescript];" > eslint.config.js
    npx eslint --format json src > report.txt || true
  else
    npm install --no-audit --no-fund "$packed"/*.tgz oxlint >/dev/null
    echo "import { recommended, typescript } from '@hey-proxie/clean-code-lint/oxlint'; export default { extends: [recommended, typescript] };" > oxlint.config.ts
    npx oxlint -c oxlint.config.ts --format json src > report.txt || true
  fi
  test "$(grep -oE 'defines a type in the place where it is used' report.txt | wc -l | tr -d ' ')" -eq 3
  test "$(grep -oE 'is defined among the code of' report.txt | wc -l | tr -d ' ')" -eq 0
  cd "$OLDPWD"
done
```
