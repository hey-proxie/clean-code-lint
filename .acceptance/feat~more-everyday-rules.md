`recommended` has nine more rules, in ESLint and Oxlint. `import-x/no-cycle` reports files that import each other in a circle, and not an import of a type alone. From `eslint-plugin-unicorn` come `custom-error-definition`, `no-caught-error-message-rewrite`, `no-missing-local-resource`, `no-process-exit`, `no-repeated-call-wrappers`, `no-unused-properties`, `no-useless-else` and `prefer-switch`. `no-useless-else` takes the place of ESLint's `no-else-return`, which sees an `else` after `return` only.

A function of `node:path` may be imported by its name. `max-files-per-directory` does not count `*.test.support.ts` and `*.spec.support.ts`. A project gets new reports from the nine rules, and fewer from these two.

The catalog's reasons for the rules of the plugin that stay out are corrected where they did not match what a rule does. `consistent-class-member-order` stays out, because no order of methods satisfies both it and `stepdown-order` where a private method calls a public one.

Acceptance:

```bash
set -euo pipefail
pnpm run build
npx rstest run test/basic-rules.test.ts test/unicorn-rules.test.ts test/unicorn-catalog.test.ts test/catalog.test.ts test/readme.test.ts test/regression.test.ts src/rules/files/max-files-per-directory.test.ts src/rules/tests/test-asserts.test.ts
npx tsc --noEmit -p tsconfig.json
npx eslint .
```
