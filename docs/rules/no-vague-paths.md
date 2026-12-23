# clean-code/no-vague-paths

Do not call a file or a directory `utils`, `helpers`, `misc` or `common`: say what is in it.

- **Config:** none; turn it on by name
- **Fix:** none
- **Catalog entry:** NAM-24
- **Source:** *Clean Code, 2nd Edition*, chapter 4 Meaningful Names § Make Meaningful Distinctions

## Why it matters

The name fits any code, so a reader cannot tell what is inside, and everything without a home ends up there.

## What it reports

A file or a directory whose whole name, without its extensions, is one of these words, in any case: `util`, `utils`, `utility`, `utilities`, `helper`, `helpers`, `misc`, `miscellaneous`, `common`, `stuff`, `things`, `various`, `general`. A directory is reported once for each file in it. Only directories below the one the linter runs in are read.

A name with another word in it is not reported (`date-utils.ts`), and neither are `lib`, `shared` and `core`, which many projects use for a layer.

## Options

`words`: the words to report, in lower case, in place of the list above.

```json
{ "clean-code/no-vague-paths": ["error", { "words": ["utils", "helpers", "shared"] }] }
```

## Examples

Incorrect:

```text
src/utils.ts
src/helpers/parse.ts
```

Correct:

```text
src/date-format.ts
src/invoices/parse.ts
```

## Why there is no autofix

Renaming a file breaks the imports in other files, and the right name depends on what the file holds.
