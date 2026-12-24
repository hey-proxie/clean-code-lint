# clean-code/package-json-strict-json

`package.json` is strict JSON, with no comment, no trailing comma and no key written twice.

- **Config:** `package-json`
- **Fix:** no
- **Catalog entry:** PKG-02 in [`docs/catalog-package-json.md`](../../catalog-package-json.md)
- **Source:** *RFC 8259*, § 4 Objects

## Why it matters

npm and Node read this file as strict JSON: they refuse it when it is not, and when a key is written twice they drop the first value without a word.

## What it reports

- A file that `JSON.parse` refuses, with its reason.
- Each key that an earlier key in the same object already has, at any depth.

ESLint only: Oxlint does not lint JSON files.

## Examples

Incorrect:

```json
{
  "scripts": { "test": "rstest run" },
  "scripts": { "build": "rslib build" }
}
```

Correct:

```json
{
  "scripts": { "test": "rstest run", "build": "rslib build" }
}
```

## Why there is no autofix

Two values for one key contradict each other, and only the author knows which one is meant.
