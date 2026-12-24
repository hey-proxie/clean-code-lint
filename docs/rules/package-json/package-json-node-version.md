# clean-code/package-json-node-version

`package.json` says which Node versions the code runs on, as a range in `engines.node` that names the oldest one.

- **Config:** `package-json`
- **Fix:** no
- **Catalog entry:** PKG-01 in [`docs/catalog-package-json.md`](../../catalog-package-json.md)
- **Source:** *npm Docs*, package.json § engines

## Why it matters

Without it, nobody can tell which language features the code may use, and it fails only when it runs on a Node that is too old.

The `recommended-extended` config reads the same value, to turn on the rules for newer Node versions.

## What it reports

- A `package.json` with no `engines.node`. A private package is reported too.
- A value that is not a version range, such as `"twenty"`.
- A range with no oldest version, such as `"*"` or `"<26"`.

It does not judge which versions the range allows.

ESLint only: Oxlint does not lint JSON files.

## Examples

Incorrect:

```json
{ "name": "orders", "engines": { "npm": ">=10" } }
```

```json
{ "name": "orders", "engines": { "node": "*" } }
```

Correct:

```json
{ "name": "orders", "engines": { "node": ">=24" } }
```

## Why there is no autofix

Only the project knows the oldest version its code is tested on.
