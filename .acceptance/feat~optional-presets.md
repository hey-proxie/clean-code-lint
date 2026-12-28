`tanstack-query` and `markdown` are new opt-in configs, `react-extended` has `only-export-components`, and `package-json` asks for order and exact dev dependencies, each with a catalog entry, and this repository's own files follow them.

Acceptance:

```bash
set -euo pipefail
pnpm run build
npx rstest run test/query-config.test.ts test/file-configs.test.ts test/package-json-config.test.ts test/react-config.test.ts test/runtime-configs.test.ts test/package.test.ts test/readme.test.ts
npx tsc --noEmit -p tsconfig.json
npx eslint .
```
