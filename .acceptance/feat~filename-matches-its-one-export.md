Both file-name rules are in `recommended`, for ESLint and Oxlint; `filename-matches-module` checks files with one main export.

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
  project="$(mktemp -d)" && cd "$project" && npm init -y >/dev/null && npm pkg set type=module && mkdir src
  echo 'export const parseLedger = 1;' | tee src/table.js src/ledger.js > /dev/null
  echo 'export const width = 1, height = 2;' > src/box.js # several exports: left alone
  echo 'export const utils = 1;' > src/utils.js
  if [ "$linter" = eslint ]; then
    npm install --no-audit --no-fund "$packed"/*.tgz eslint@10 typescript-eslint >/dev/null
    echo "import plugin from '@hey-proxie/clean-code-lint'; export default plugin.configs.recommended;" > eslint.config.js
    npx eslint --format json src > report.txt || true
  else
    npm install --no-audit --no-fund "$packed"/*.tgz oxlint >/dev/null
    echo "import { recommended } from '@hey-proxie/clean-code-lint/oxlint'; export default { extends: [recommended] };" > oxlint.config.ts
    npx oxlint -c oxlint.config.ts --format json src > report.txt || true
  fi
  node -e '
    const text = require("fs").readFileSync("report.txt", "utf8"), read = JSON.parse(text);
    const found = Array.isArray(read)
      ? read.flatMap((file) => file.messages.map((m) => `${m.ruleId} ${file.filePath.split("/").pop()}`))
      : read.diagnostics.map((d) => `${d.code.replace(/\((.*)\)/, "/$1")} ${d.filename.split("/").pop()}`);
    const ours = found.filter((line) => /^clean-code\/(no-vague-paths|filename-matches-module)/.test(line)).sort().join(", ");
    const expected = "clean-code/filename-matches-module table.js, clean-code/no-vague-paths utils.js";
    if (ours !== expected) { console.error(`got: ${ours}\n${text.slice(0, 600)}`); process.exit(1); }'
  cd "$OLDPWD"
done
```
