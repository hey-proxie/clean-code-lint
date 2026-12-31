The command has a second codemod, `full-names`. It writes the names `unicorn/name-replacements` reports in full, with TypeScript's own rename, and picks between two offered names by the type of the value. It leaves a name whose type does not decide, one that other files use, and the names of properties. `test/full-names-codemod.test.ts` runs the built command on small projects and has TypeScript check each result.

Acceptance:

```bash
set -euo pipefail
pnpm run build
npx rstest run test/full-names-codemod.test.ts test/move-types-codemod.test.ts test/package.test.ts test/readme.test.ts
npx tsc --noEmit -p tsconfig.json
npx eslint .
node dist/cli.mjs --help | grep -q 'full-names'
```
