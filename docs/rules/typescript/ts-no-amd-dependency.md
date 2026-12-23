# clean-code/ts-no-amd-dependency

Load a module with `import`, not with a `/// <amd-dependency />` directive.

- **Config:** `typescript`
- **Fix:** no
- **Catalog entry:** TS-14 in [`docs/catalog-typescript.md`](../../catalog-typescript.md)
- **Source:** *Programming TypeScript*, Boris Cherny, Appendix E, § Deprecated Directives

## Why it matters

Only the compiler sees the directive, so tools that follow imports miss the module, and what it loads has no type.

## What it reports

A `///` comment that is an `amd-dependency` directive, such as `/// <amd-dependency path="legacy" />`, in a TypeScript or a JavaScript file.

It does not report:

- `/// <amd-module … />`, which names a module and loads nothing;
- `/// <reference … />` directives, which are `@typescript-eslint/triple-slash-reference` in `typescript-extended` (TS-13);
- a `//` or `/* */` comment that only mentions the directive.

## Examples

Incorrect:

```ts
/// <amd-dependency path="legacy" />
```

Correct:

```ts
import "legacy";
```

## Why there is no autofix

The `import` that replaces the directive needs a binding name and a module path in the form the project's module resolution uses, and the directive's `name` attribute is not always a valid binding.
