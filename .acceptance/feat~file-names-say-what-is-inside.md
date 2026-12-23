Two rules check what a file name says, under ESLint and Oxlint, in no config: `no-vague-paths` and `filename-matches-module`.

Acceptance:
```bash
set -euo pipefail
pnpm install --frozen-lockfile
pnpm run build
pnpm run typecheck
pnpm run lint
pnpm exec rstest run
# Both rules, turned on by name from the packed package, in a project with only ESLint and in one with only Oxlint.
packed="$(mktemp -d)" && npm pack --ignore-scripts --pack-destination "$packed" >/dev/null
rules='{ "clean-code/no-vague-paths": "error", "clean-code/filename-matches-module": "error" }'
for linter in eslint oxlint; do
  project="$(mktemp -d)" && cd "$project" && npm init -y >/dev/null && npm pkg set type=module && mkdir src
  echo 'export const parseLedger = 1;' | tee src/table.js src/ledger.js > /dev/null
  echo 'export const utils = 1;' > src/utils.js
  if [ "$linter" = eslint ]; then
    npm install --no-audit --no-fund "$packed"/*.tgz eslint@10 >/dev/null
    echo "import plugin from '@hey-proxie/clean-code-lint/plugin'; export default [{ plugins: { 'clean-code': plugin }, rules: $rules }];" > eslint.config.js
    npx eslint --format json src > report.txt || true
  else
    npm install --no-audit --no-fund "$packed"/*.tgz oxlint >/dev/null
    echo "{ \"jsPlugins\": [{ \"name\": \"clean-code\", \"specifier\": \"@hey-proxie/clean-code-lint/plugin\" }], \"rules\": $rules }" > .oxlintrc.json
    npx oxlint --format json src > report.txt || true
  fi
  node -e '
    const text = require("fs").readFileSync("report.txt", "utf8"), read = JSON.parse(text);
    const found = Array.isArray(read)
      ? read.flatMap((file) => file.messages.map((m) => `${m.ruleId} ${file.filePath.split("/").pop()}`))
      : read.diagnostics.map((d) => `${d.code.replace(/\((.*)\)/, "/$1")} ${d.filename.split("/").pop()}`);
    const ours = found.filter((line) => line.startsWith("clean-code/")).sort().join(", ");
    const expected = "clean-code/filename-matches-module table.js, clean-code/no-vague-paths utils.js";
    if (ours !== expected) { console.error(`got: ${ours}\n${text.slice(0, 600)}`); process.exit(1); }'
  cd "$OLDPWD"
done
```
