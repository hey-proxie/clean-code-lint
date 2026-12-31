# clean-code/max-files-per-directory

Keep at most 20 code files directly in one directory: put files that belong together in a directory of their own.

- **Config:** `recommended`
- **Fix:** none
- **Catalog entry:** FMT-09
- **Source:** *Clean Code, 2nd Edition*, chapter 6 Formatting § Conceptual Affinity

## Why it matters

A long flat list does not show a reader where to start, or which files belong together.

## What it reports

A directory with more than 20 code files directly in it. Files in its subdirectories do not count, and neither do tests, what tests share (`.test.support.ts`), fixtures, stories, `.types.ts` files, `.d.ts` files and configuration files.

A directory is reported once, on the first of its code files by name. So lint the whole project to see every report: a run over changed files only shows it when that first file is one of them.

## Options

- `max` (default `20`): how many code files a directory may hold.
- `ignore`: regular expressions for directories to leave alone. Each is tested against the directory's path from where the linter runs, such as `src/generated`.

```json
{ "clean-code/max-files-per-directory": ["error", { "max": 30, "ignore": ["^src/generated$"] }] }
```

## Examples

Incorrect: 60 files side by side.

```text
src/claim-row.ts
src/claim-stall.ts
src/wake-reviewer.ts
src/wake-spawn.ts
...
```

Correct: one directory per responsibility.

```text
src/claims/claim-row.ts
src/claims/claim-stall.ts
src/wake/wake-reviewer.ts
src/wake/wake-spawn.ts
```

## Why there is no autofix

Moving a file breaks the imports in other files, and which files belong together is a decision about the design.
