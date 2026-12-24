`package-json`, under ESLint only, checks every `package.json` and no other file. `package-json-node-version` reports a missing `engines.node`, a value that is not a semver range, and a range with no oldest version (`*`, `<26`), in private packages too; it does not judge which versions the range allows. `package-json-strict-json` reports a key written twice and a file `JSON.parse` refuses. The catalog places every rule of `eslint-plugin-package-json`: 50 are on and 54 are left out, with the reason. Without that plugin, linting a `package.json` says to install it, and every other config works. This repository's own `package.json` follows the config.

Acceptance:
```bash
set -euo pipefail
pnpm install --frozen-lockfile
pnpm run build
pnpm run typecheck
pnpm run lint
pnpm exec rstest run
# `package-json` from the packed package, in a project of its own.
packed="$(mktemp -d)" && npm pack --ignore-scripts --pack-destination "$packed" >/dev/null
project="$(mktemp -d)" && cd "$project" && npm init -y >/dev/null && npm pkg set type=module
npm install --no-audit --no-fund "$packed"/*.tgz eslint@10 typescript-eslint >/dev/null
echo "import plugin from '@hey-proxie/clean-code-lint'; export default [...plugin.configs.recommended, ...plugin.configs['package-json']];" > eslint.config.js
npx eslint package.json > missing.txt 2>&1 || true
grep -q 'The package-json config needs eslint-plugin-package-json' missing.txt
npm install --no-audit --no-fund eslint-plugin-package-json@1 >/dev/null
mkdir -p good none twice && echo '{ "a": 1, "a": 2 }' > good/data.json
echo '{ "name": "good", "type": "module", "private": true, "engines": { "node": ">=24" } }' > good/package.json
echo '{ "name": "none", "type": "module", "private": true }' > none/package.json
echo '{ "name": "twice", "name": "twice", "type": "module", "private": true, "engines": { "node": ">=24" } }' > twice/package.json
npx eslint good
npx eslint none > none.txt && exit 1 || grep -q 'package-json-node-version' none.txt
npx eslint twice > twice.txt && exit 1 || grep -q 'package-json-strict-json' twice.txt
```
