`browser` turns on the 34 rules of `docs/catalog-browser.md` on every JavaScript and TypeScript file, in ESLint and Oxlint. `node-extended` gains NODE-11 to NODE-13, so it now needs `eslint-plugin-unicorn` in both linters. The catalog says why four rules about Node and the browser are in neither config. The rules read names, not types, so a DOM method name on another object is reported too. Without the plugin, linting with either config, or with both stacked, says to install it, and every other config works.

Acceptance:
```bash
set -euo pipefail
pnpm install --frozen-lockfile
pnpm run build
pnpm run typecheck
pnpm run lint
pnpm exec rstest run
# Both configs from the packed package, in a project of its own.
packed="$(mktemp -d)" && npm pack --ignore-scripts --pack-destination "$packed" >/dev/null
project="$(mktemp -d)" && cd "$project" && npm init -y >/dev/null && npm pkg set type=module
npm install --no-audit --no-fund "$packed"/*.tgz eslint@10 typescript-eslint eslint-plugin-n@17 >/dev/null
echo "import plugin from '@hey-proxie/clean-code-lint'; const { recommended, browser, node } = plugin.configs; export default [...recommended, ...browser, ...node, ...plugin.configs['node-extended']];" > eslint.config.js
echo 'export function stop(button) { button.removeEventListener("click", () => button.remove()); }' > page.js
echo 'import { join } from "path"; export const file = join("a", "b");' > server.js
npx eslint page.js > missing.txt 2>&1 || true
grep -q 'config needs eslint-plugin-unicorn' missing.txt
npm install --no-audit --no-fund eslint-plugin-unicorn@81 >/dev/null
npx eslint page.js > page.txt && exit 1 || grep -q 'unicorn/no-invalid-remove-event-listener' page.txt
npx eslint server.js > server.txt && exit 1 || grep -q 'unicorn/prefer-node-protocol' server.txt
```
