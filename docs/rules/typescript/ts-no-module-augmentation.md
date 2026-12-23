# clean-code/ts-no-module-augmentation

Wrap a module and export the wrapper, instead of augmenting the module with `declare module "…"`.

- **Config:** `typescript`
- **Fix:** no
- **Catalog entry:** TS-15 in [`docs/catalog-typescript.md`](../../catalog-typescript.md)
- **Source:** *Programming TypeScript*, Boris Cherny, § Modules

## Why it matters

The change applies everywhere, but only once the file that makes it is loaded, so code can work or break by import order.

## What it reports

A `declare module "<specifier>" { … }` whose name is a string, in a file that has an `import` or an `export` (a module). That is the usual form of an augmentation: `import 'react'`, then `declare module 'react'`.

It does not report:

- the same declaration in a file with no `import` or `export`, such as a script-mode `.d.ts` file, which declares the types of an untyped module rather than changing a typed one;
- `declare global { … }`, the way to extend a built-in prototype;
- `declare module Orders { … }` or `namespace Orders { … }`, whose name is an identifier.

## Where this departs from its source

A script-mode file can augment a module too, and the source treats both alike. From the syntax alone, the rule cannot tell that from an ambient declaration of an untyped module, and leaves both alone.

## Examples

Incorrect:

```ts
import type { User } from "./user";

declare module "express" {
  interface Request {
    user: User;
  }
}
```

Correct:

```ts
import type { Request } from "express";
import type { User } from "./user";

export interface AuthenticatedRequest extends Request {
  user: User;
}
```

## Why there is no autofix

The replacement is a wrapper module, and its name and its callers are a design change.
