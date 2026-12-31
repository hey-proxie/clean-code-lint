The command has a fourth codemod, `document-comments`, for `ai-no-inline-comments`. It turns a `//` comment that `ai-no-inline-comments` reports into a doc comment when it is right above a declaration, or at the top of a file. At the top of a file an empty line may follow the comment; below the first line of code it may not. A comment right below a doc comment is joined to it.

These it leaves as they are, because a person has to decide: a comment inside a function; one at the end of a line of code, or going on from such a one; one next to a doc comment that has tags, or right above another doc comment; a heading drawn with dashes; and code that was commented out. `test/document-comments-codemod.test.ts` runs the built command on small projects and has TypeScript check each result.

Acceptance:

```bash
set -euo pipefail
pnpm run build
npx rstest run test/document-comments-codemod.test.ts test/array-sorting-codemod.test.ts test/full-names-codemod.test.ts test/move-types-codemod.test.ts test/readme.test.ts
npx tsc --noEmit -p tsconfig.json
npx eslint .
node dist/cli.mjs --help | grep -q 'document-comments'
```
