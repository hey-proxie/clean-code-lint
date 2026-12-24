`css`, `json` and `html` are three opt-in configs for ESLint only, each on its own kind of file. `docs/catalog-files.md` places every rule of `@eslint/css`, `@eslint/json` and `@html-eslint/eslint-plugin`: 62 rules are on across the three, some of them from `eslint-plugin-unicorn`, and the others are left out with the reason. `json` leaves `package.json` and `package-lock.json` alone. A custom property that the file does not define is not reported. A missing plugin is reported as what to install, and does not affect the other configs.

Acceptance:
```bash
set -euo pipefail
pnpm install --frozen-lockfile
pnpm run build
pnpm run typecheck
pnpm run lint
pnpm exec rstest run
# The three configs from the packed package, in a project of its own.
packed="$(mktemp -d)" && npm pack --ignore-scripts --pack-destination "$packed" >/dev/null
project="$(mktemp -d)" && cd "$project" && npm init -y >/dev/null && npm pkg set type=module
npm install --no-audit --no-fund "$packed"/*.tgz eslint@10 typescript-eslint >/dev/null
echo "import plugin from '@hey-proxie/clean-code-lint'; const { recommended, css, json, html } = plugin.configs; export default [...recommended, ...css, ...json, ...html];" > eslint.config.js
echo '.order { colr: red; }' > page.css
echo '{ "id": 1, "id": 2 }' > data.json
echo '<html><head></head><body></body></html>' > page.html
npx eslint data.json > missing.txt 2>&1 || true
grep -q 'The json config needs @eslint/json' missing.txt
npm install --no-audit --no-fund @eslint/css@2 @eslint/json@2 @html-eslint/eslint-plugin@0.70 eslint-plugin-unicorn@81 >/dev/null
npx eslint page.css data.json page.html > all.txt && exit 1 || true
grep -q 'css/no-invalid-properties' all.txt
grep -q 'json/no-duplicate-keys' all.txt
grep -q 'html/require-lang' all.txt
```
