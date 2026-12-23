A directory with more than 20 code files is reported once by `recommended`, under ESLint and Oxlint, and this repository has none.

Acceptance:
```bash
set -euo pipefail
pnpm install --frozen-lockfile
pnpm run build
pnpm run typecheck
pnpm run lint
pnpm exec rstest run
# `recommended` alone from the packed package, in a project with only ESLint and in one with only Oxlint.
packed="$(mktemp -d)" && npm pack --ignore-scripts --pack-destination "$packed" >/dev/null
for linter in eslint oxlint; do
  project="$(mktemp -d)" && cd "$project" && npm init -y >/dev/null && npm pkg set type=module && mkdir -p src/full src/crowded src/generated
  for n in $(seq 10 30); do for d in full crowded generated; do echo "export const ${d}Row = $n;" > "src/$d/row-$n.js"; done; done
  rm src/full/row-30.js # 20 files: allowed
  off='"clean-code/max-files-per-directory": ["error", { "ignore": ["^src/generated$"] }]'
  if [ "$linter" = eslint ]; then
    npm install --no-audit --no-fund "$packed"/*.tgz eslint@10 typescript-eslint >/dev/null
    echo "import plugin from '@hey-proxie/clean-code-lint'; export default [...plugin.configs.recommended, { rules: { $off } }];" > eslint.config.js
    npx eslint --format json src > report.txt || true
  else
    npm install --no-audit --no-fund "$packed"/*.tgz oxlint >/dev/null
    echo "import { recommended } from '@hey-proxie/clean-code-lint/oxlint'; export default { extends: [recommended], rules: { $off } };" > oxlint.config.ts
    npx oxlint -c oxlint.config.ts --format json src > report.txt || true
  fi
  test "$(grep -oE 'The directory `[^`]*` holds [0-9]+ code files' report.txt | sort -u)" = 'The directory `src/crowded` holds 21 code files'
  test "$(grep -oE 'The directory `[^`]*` holds' report.txt | wc -l | tr -d ' ')" -eq 1
  cd "$OLDPWD"
done
```
