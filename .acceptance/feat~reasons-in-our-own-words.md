Every rule says why it matters in our own words, no report or rule page presents a book, and no rule behaves differently.

Acceptance:
```bash
set -euo pipefail
pnpm install --frozen-lockfile
pnpm run build
# No rule's cases change, so no rule behaves differently.
git diff --exit-code origin/main...HEAD -- ':(glob)src/rules/**/*.test.ts'
# Reports, rule pages and the README: the checks are in test/rule-documentation.test.ts.
pnpm run typecheck
pnpm run lint
pnpm exec rstest run
# The packed package, in a project with only ESLint and in one with only Oxlint.
packed="$(mktemp -d)" && npm pack --ignore-scripts --pack-destination "$packed" >/dev/null
for linter in eslint oxlint; do
  project="$(mktemp -d)" && cd "$project" && npm init -y >/dev/null && npm pkg set type=module && mkdir src
  printf 'export function isLong(text) {\n  if (text.length > 9) return true;\n  return false;\n}\n' > src/text.js
  if [ "$linter" = eslint ]; then
    npm install --no-audit --no-fund "$packed"/*.tgz eslint@10 >/dev/null
    echo 'import plugin from "@hey-proxie/clean-code-lint/plugin"; export default [{ plugins: { "clean-code": plugin }, rules: { "clean-code/return-boolean-directly": "error" } }];' > eslint.config.js
    test ! -e node_modules/oxlint
    npx eslint src > report.txt || true
    grep -q 'clean-code/return-boolean-directly' report.txt
  else
    npm install --no-audit --no-fund "$packed"/*.tgz oxlint >/dev/null
    echo 'import { recommended } from "@hey-proxie/clean-code-lint/oxlint"; export default { extends: [recommended] };' > oxlint.config.ts
    test ! -e node_modules/eslint
    npx oxlint -c oxlint.config.ts src > report.txt || true
    grep -q 'clean-code(return-boolean-directly)' report.txt
  fi
  grep -q 'Why: ' report.txt
  cd - >/dev/null
done
```
