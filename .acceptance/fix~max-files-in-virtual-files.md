`max-files-per-directory` reads the directory of the real file. A script that a processor takes out of another file, such as `page.astro/1_1.ts`, stopped the whole lint with `ENOTDIR`; now it is not reported, since it is not a file of its own. What the rule reports for every other file is unchanged.

Acceptance:
```bash
set -euo pipefail
pnpm install --frozen-lockfile
pnpm run build
pnpm run typecheck
pnpm run lint
pnpm exec rstest run
```
