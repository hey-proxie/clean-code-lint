# clean-code/filename-matches-module

Name a file after its one main export: the two names share a word.

- **Config:** `recommended`
- **Fix:** none
- **Catalog entry:** NAM-25
- **Source:** *Clean Code, 2nd Edition*, chapter 13 Clean Classes § Classes and Modules versus Files

## Why it matters

People look for code by the names of files, so a file called something else is found late, or written a second time.

## What it reports

A file with one main export, when no word of the file's name, or of the directory it is in, is a word of that export or of a type beside it. The main export is the only one that is not a type. `retry-queue.ts`, `retryQueue.ts` and `RetryQueue.ts` are the same words, and so are forms of one word: `parser.ts` may export `parse`, and `board-load/sweep.ts` may export `syncBoardLoad`.

It does not report:

- a file with several exports, unless `severalExports` is on: `export const { parse, print } = tools;` counts as two;
- a file with no exports of its own, or that passes on another module's;
- a file whose one export is `main` or a constant such as `REPO`;
- `index`, `main`, `cli`, `bin`, `server` and `setup` files;
- tests, fixtures, harnesses, stories, configuration files, `.d.ts` files, and files in a directory of fixtures.

It compares words, not meanings, so it also reports some names a reader would accept, such as `otpauth.ts` exporting `parseTotpSecret`. Use the export's word in the file's name, or list the file in `ignore`.

## Options

`ignore`: regular expressions for file names to leave alone, extensions included.

```json
{ "clean-code/filename-matches-module": ["error", { "ignore": ["^routes\\."] }] }
```

`severalExports` (default `false`): also check files with more than one main export, which need to share a word with any one of them. It reports many more good names: in one repository of 4,338 files, 97 reports instead of 9.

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
