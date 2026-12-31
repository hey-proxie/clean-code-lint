`no-source-text-in-tests` is in `recommended`, for test files. It reports `readFileSync` and `readFile` when the path is made from the test's own place and ends in a program file's extension. Paths to built files, other people's code, test data, declaration files and minified files are not reported, and neither is a path the file alone cannot tell.

Acceptance:

```bash
set -euo pipefail
npx tsc --noEmit -p tsconfig.json
npx eslint .
pnpm run build
pnpm exec rstest run
node -e 'import("./dist/index.mjs").then(({ default: plugin }) => { const on = plugin.configs.recommended.some((block) => block.rules?.["clean-code/no-source-text-in-tests"]); if (!on) throw new Error("the rule is not in recommended"); })'
```
