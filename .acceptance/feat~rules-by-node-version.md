`recommended-extended` turns on ten more rules of `eslint-plugin-unicorn` when the oldest version in `engines.node`, in the `package.json` nearest to the folder the linter runs in, has the feature the rule asks for: four from Node 24, six more from Node 26. With no `engines.node`, a value that is not a range, or a range that starts lower, they stay off. The Node version that runs the linter does not count, and every package linted in one run gets the same rules. `no-invalid-temporal-arithmetic` is on for every project.

Acceptance:
```bash
set -euo pipefail
pnpm install --frozen-lockfile
pnpm run build
pnpm run typecheck
pnpm run lint
pnpm exec rstest run
# One packed project per linter: `new Promise` around a callback is reported from Node 24, and `new Date()` from Node 26.
packed="$(mktemp -d)" && npm pack --ignore-scripts --pack-destination "$packed" >/dev/null
for linter in eslint oxlint; do
  project="$(mktemp -d)" && cd "$project" && npm init -y >/dev/null && npm pkg set type=module && mkdir src
  echo 'export const start = (task) => new Promise((resolve) => resolve(task()));' > src/start.js
  echo 'export const today = () => new Date();' > src/today.js
  if [ "$linter" = eslint ]; then
    npm install --no-audit --no-fund "$packed"/*.tgz eslint@10 typescript-eslint eslint-plugin-unicorn@81 >/dev/null
    echo "import plugin from '@hey-proxie/clean-code-lint'; export default [...plugin.configs['recommended-extended']];" > eslint.config.js
  else
    npm install --no-audit --no-fund "$packed"/*.tgz oxlint eslint-plugin-unicorn@81 >/dev/null
    echo "import { recommendedExtended } from '@hey-proxie/clean-code-lint/oxlint'; export default { extends: [recommendedExtended] };" > oxlint.config.ts
  fi
  reported() {
    if [ "$linter" = eslint ]; then npx eslint --format json src > report.txt || true; else npx oxlint -c oxlint.config.ts --format json src > report.txt || true; fi
    { grep -oE 'prefer-(promise-try|temporal)\b' report.txt || true; } | sort -u | tr '\n' ' '
  }
  test "$(reported)" = ""
  npm pkg set engines.node='^22.18 || >=24' && test "$(reported)" = ""
  npm pkg set engines.node='>=24' && test "$(reported)" = "prefer-promise-try "
  npm pkg set engines.node='>=26' && test "$(reported)" = "prefer-promise-try prefer-temporal "
  cd "$OLDPWD"
done
```
