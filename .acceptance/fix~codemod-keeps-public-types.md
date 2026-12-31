`codemod move-types` keeps a package's public types: a file that `exports`, `main`, `module`, `types` or `typings` of `package.json` names exports the types that leave it from its types file. Where the source of such an entry is not found, every file of that package does. Cases in `test/move-types-codemod.test.ts` cover each of the five fields, patterns in `exports`, and an entry that is not found.

Acceptance:

```bash
set -euo pipefail
pnpm run build
npx rstest run test/move-types-codemod.test.ts test/full-names-codemod.test.ts
npx tsc --noEmit -p tsconfig.json
npx eslint .
```
