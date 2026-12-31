The command has a fourth codemod, `document-comments`, for `ai-no-inline-comments`. It turns a comment right above a declaration, or at the top of a file, into a doc comment, and leaves the others. At the top of a file an empty line may follow the comment; below the first line of code it may not. `test/document-comments-codemod.test.ts` runs the built command on small projects and has TypeScript check each result.

Acceptance:

```bash
set -euo pipefail
pnpm run build
npx rstest run test/document-comments-codemod.test.ts test/array-sorting-codemod.test.ts test/full-names-codemod.test.ts test/move-types-codemod.test.ts test/readme.test.ts
npx tsc --noEmit -p tsconfig.json
npx eslint .
node dist/cli.mjs --help | grep -q 'document-comments'
```
