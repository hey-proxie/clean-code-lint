Every job here has a time limit, a pull request's run ends at its first failure, and CI holds both with `workflow-check` (HEY-680, step 5 of 5).

Acceptance:
```bash
pnpm run build
pnpm exec tsc --noEmit
pnpm run lint
pnpm exec rstest run test/ci-workflow.test.ts test/auto-arm-workflow.test.ts test/workflows.test.ts
npx --yes --package @hey-proxie/toolchain@0.25.1 workflow-check
bash -c 'd=$(mktemp -d) && cp -r .github "$d" && sed -i "0,/timeout-minutes/{/timeout-minutes/d}" "$d/.github/workflows/ci.yml" && ! npx --yes --package @hey-proxie/toolchain@0.25.1 workflow-check --root "$d"'
```
