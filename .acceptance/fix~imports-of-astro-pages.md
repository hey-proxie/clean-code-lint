`recommended` tells `eslint-plugin-import-x` to read an imported TypeScript file with TypeScript's parser. Without it the plugin used the parser of the file that imports it, so `import-x/no-cycle` missed a circle between a `.js` and a `.ts` file, and printed "Error while parsing" for each TypeScript file an `.astro` page imports. Two samples in `test/fixtures/basic/src/mixed-circle/` hold it, in ESLint and in Oxlint.

Acceptance:

```bash
set -euo pipefail
pnpm run build
npx rstest run test/basic-rules.test.ts test/configs.test.ts test/catalog.test.ts test/readme.test.ts test/setup.test.ts
npx tsc --noEmit -p tsconfig.json
npx eslint .
```
