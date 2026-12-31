The package has a command, `npx @hey-proxie/clean-code-lint codemod move-types`, that moves the types `ts-types-in-types-file` reports to types files and mends the imports and exports of every file that uses them. It runs the rule itself to find them, and TypeScript's own "Move to file" to move them. With `--inline` it also names and moves shapes written where they are used. A file where the move would cause a type error is put back and named. `test/move-types-codemod.test.ts` runs the built command on small projects and has TypeScript check each result.

Acceptance:

```bash
set -euo pipefail
pnpm run build
npx rstest run test/move-types-codemod.test.ts test/package.test.ts test/adr.test.ts test/readme.test.ts test/rule-documentation.test.ts
npx tsc --noEmit -p tsconfig.json
npx eslint .
node dist/cli.mjs --help | grep -q 'codemod move-types'
```
