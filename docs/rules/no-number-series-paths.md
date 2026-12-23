# clean-code-book/no-number-series-paths

Name files and directories after what they hold: no numbered pieces (`gh-ledger-m2.ts`, `part3/`).

- **Config:** `recommended`
- **Fix:** none
- **Catalog entry:** NAM-23

## What the book says

> "We name our source files and the directories that contain them."

> "Such names are not dis-informative, they are uninformative; they provide no clue to the author's intention."

*Clean Code, 2nd Edition*, chapter 4 Meaningful Names, introduction and § Make Meaningful Distinctions (bookCTX chunk 8).

> "Generally, stick to a single module or class per source file."

*Clean Code, 2nd Edition*, chapter 13 Clean Classes § Classes and Modules versus Files (bookCTX chunk 21).

## What it reports

A file whose name has a part that ends in a number of one or two digits, alone or with a word before it: `gh-ledger-m2.ts`, `linear-part2.test.ts`, `server.support-1.ts`, `utils2.ts`. And a directory named that way, for each file in it. Only directories below the one the linter runs in are read.

A number says which piece a file is, not what is in it. It usually means a long file was cut by length, for example to satisfy `max-lines`. Numbered pieces are not a way to satisfy that rule: each new file needs a responsibility of its own, and a name that says it.

It does not report:

- terms with digits in them: `sha256`, `utf-8`, `base64`, `http2`, `es2015` and the like;
- versions and dates: `api/v2/`, `channel-tables-4.1.2.test.ts`, `report-2026-12-23.ts`;
- numbers of three digits or more, which are ids, years or status codes: `issue-1420.test.ts`, `404.tsx`;
- numbers at the start of a name: `0002-add-users.ts`;
- headings: `h1.tsx`.

## Options

`ignore`: regular expressions for names to leave alone. Each is tested against one file or directory name, extensions included.

```json
{ "clean-code-book/no-number-series-paths": ["error", { "ignore": ["^q[1-4]$"] }] }
```

## Examples

Incorrect: one file cut in two by length. Each piece holds part of the retry queue, and neither name says so.

```text
src/gh-ledger.ts
src/gh-ledger-m1.ts
src/gh-ledger-m2.ts
```

Correct: one responsibility per file, named after it.

```text
src/gh-ledger/parse-ledger.ts
src/gh-ledger/hourly-callers.ts
src/gh-ledger/pool-alarms.ts
src/gh-ledger/retry-queue.ts
```

## Why there is no autofix

Renaming a file breaks the imports in other files, and a linter sees one file at a time. The right name also depends on what the file holds, and dividing it differently is often the real remedy.
