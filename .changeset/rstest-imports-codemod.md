---
"@hey-proxie/clean-code-lint": minor
---

Adds the codemod `rstest-imports`: `npx @hey-proxie/clean-code-lint codemod rstest-imports` takes test functions from `@rstest/core` in place of `node:test`, and writes the `skip` option, which rstest does not read, as `test.skip` or `test.skipIf`. `--except <glob>` names files to leave alone.
