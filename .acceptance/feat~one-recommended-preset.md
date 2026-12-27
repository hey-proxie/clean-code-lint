A project that installs only this package, ESLint and typescript-eslint, or only this package and Oxlint, gets the rules of `eslint-plugin-unicorn` and the `typescript` rules from `recommended` alone.

Acceptance:
```bash
set -euo pipefail
pnpm install --frozen-lockfile
pnpm run build
pnpm run typecheck
pnpm run lint
pnpm exec rstest run
packed="$(mktemp -d)" && pnpm pack --pack-destination "$packed" >/dev/null
for linter in eslint oxlint; do
  cd "$(mktemp -d)" && echo '{ "type": "module" }' > package.json
  printf 'export function pick(ctx: string | null | undefined) {\n  if (typeof ctx !== "string") throw new Error("ctx is not a string");\n  return ctx + "\\\\d";\n}\n' > a.ts
  if [ "$linter" = eslint ]; then
    npm install --no-audit --no-fund "$packed"/*.tgz eslint@10 typescript-eslint >/dev/null
    echo 'import c from "@hey-proxie/clean-code-lint"; export default [...c.configs.recommended];' > eslint.config.js
    npx eslint a.ts > out.txt || true
  else
    npm install --no-audit --no-fund "$packed"/*.tgz oxlint >/dev/null
    echo 'import { recommended } from "@hey-proxie/clean-code-lint/oxlint"; export default { extends: [recommended] };' > oxlint.config.ts
    npx oxlint -c oxlint.config.ts a.ts > out.txt || true
  fi
  for rule in name-replacements prefer-type-error prefer-string-raw ts-no-null-and-undefined; do grep -q "$rule" out.txt || { cat out.txt; exit 1; }; done
done
```
