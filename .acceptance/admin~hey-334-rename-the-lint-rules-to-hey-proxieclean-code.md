The auto-arm trust policy, its test and `package.json`'s repository, homepage and bugs links name `hey-proxie/clean-code-lint`, where the repository moved (HEY-334, step 1 of 2).

Acceptance:
```bash
pnpm run build
pnpm run typecheck
pnpm run lint
pnpm exec rstest run test/workflows.test.ts test/package.test.ts
bash -c '! git grep -n a11ign/eslint-plugin-clean-code -- . ":!docs/adr/000[1-4]-*" ":!.acceptance/"'
```
