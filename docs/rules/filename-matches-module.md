# clean-code/filename-matches-module

Name a file after what it exports: its name shares a word with at least one export.

- **Config:** none; turn it on by name
- **Fix:** none
- **Catalog entry:** NAM-25
- **Source:** *Clean Code, 2nd Edition*, chapter 13 Clean Classes § Classes and Modules versus Files

## Why it matters

People look for code by the names of files, so a file called something else is found late, or written a second time.

## What it reports

A file when no word of its name, or of the directory it is in, is a word of anything it exports. `retry-queue.ts`, `retryQueue.ts` and `RetryQueue.ts` are the same words, and so are forms of one word: `parser.ts` may export `parse`, and `board-load/sweep.ts` may export `syncBoardLoad`.

It does not report:

- a file with no exports of its own, or that only passes on another module's;
- `index`, `main`, `cli`, `bin`, `server` and `setup` files;
- tests, fixtures, harnesses, stories, configuration files and `.d.ts` files.

It compares words, not meanings, so it also reports some good names: `overlap.ts` exporting `parsePaths` may be the right name for the file. That is why no config turns it on. Try it, and decide from its reports on your own files.

## Options

`ignore`: regular expressions for file names to leave alone, extensions included.

```json
{ "clean-code/filename-matches-module": ["error", { "ignore": ["^routes\\."] }] }
```

## Examples

Incorrect: `src/table.ts`

```ts
export function parseLedger(text: string) {}
```

Correct: `src/ledger.ts`

```ts
export function parseLedger(text: string) {}
```

## Why there is no autofix

Renaming a file breaks the imports in other files, and the right name depends on what the file holds.
