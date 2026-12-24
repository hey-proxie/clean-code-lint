`recommended-extended` turns on, under ESLint and Oxlint, the 262 rules of `eslint-plugin-unicorn` that `docs/catalog-recommended-extended.md` lists under its entries, and no other rule. The catalog places every other rule of the plugin: 70 left out, with the reason, and 54 for the config of another language or runtime, which no config turns on yet. `name-replacements` does not ask to shorten `application` or `configuration`, nor to rename `i`, `j`, `props` or `ref`, and `no-useless-undefined` does not check arguments. The plugin is an optional peer dependency: without it every other config works, and `recommended-extended` says to install it. This repository does not lint itself with the new config yet.

Acceptance:
```bash
set -euo pipefail
pnpm install --frozen-lockfile
pnpm run build
pnpm run typecheck
pnpm run lint
pnpm exec rstest run
# `recommended-extended` from the packed package, in a project with only ESLint and in one that lints with Oxlint.
packed="$(mktemp -d)" && npm pack --ignore-scripts --pack-destination "$packed" >/dev/null
for linter in eslint oxlint; do
  project="$(mktemp -d)" && cd "$project" && npm init -y >/dev/null && npm pkg set type=module && mkdir src
  echo 'export function print(deps, write) { for (let i = 0; i < deps.length; i++) { write(i, deps[i]); } }' > src/print.js
  echo 'export function find(application, id) { const row = application.rows.find((candidate) => candidate.id === id); return row ?? null; }' > src/find.js
  if [ "$linter" = eslint ]; then
    npm install --no-audit --no-fund "$packed"/*.tgz eslint@10 typescript-eslint >/dev/null
    echo "import plugin from '@hey-proxie/clean-code-lint'; export default [...plugin.configs.recommended, ...plugin.configs['recommended-extended']];" > eslint.config.js
    npx eslint src > missing.txt 2>&1 || true
    grep -q 'The recommended-extended config needs eslint-plugin-unicorn' missing.txt
    npm install --no-audit --no-fund eslint-plugin-unicorn@81 >/dev/null
    npx eslint --format json src > report.txt || true
  else
    npm install --no-audit --no-fund "$packed"/*.tgz oxlint eslint-plugin-unicorn@81 >/dev/null
    echo "import { recommended, recommendedExtended } from '@hey-proxie/clean-code-lint/oxlint'; export default { extends: [recommended, recommendedExtended] };" > oxlint.config.ts
    npx oxlint -c oxlint.config.ts --format json src > report.txt || true
  fi
  grep -qE 'unicorn(-js)?[/(]no-for-loop' report.txt
  grep -q 'should be named `dependencies`' report.txt
  test "$(grep -oE 'unicorn(-js)?[/(](no-null|name-replacements)' report.txt | sort -u | wc -l | tr -d ' ')" -eq 1
  cd "$OLDPWD"
done
```
