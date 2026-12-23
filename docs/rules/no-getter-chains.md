# clean-code/no-getter-chains

Do not chain getter calls through the objects a getter returns.

- **Config:** `recommended`
- **Fix:** none
- **Catalog entry:** OBJ-02
- **Source:** *Clean Code, 2nd Edition*, chapter 12 Objects and Data Structures § Trainwrecks

## Why it matters

Each link in the chain ties this code to one more object's structure, so moving a field breaks callers that never used it directly.

## What it reports

A getter call made on the result of another getter call, such as `ctxt.getOptions().getScratchDir().getAbsolutePath()`. A chain is reported once, at its last call. A getter call is a call of a method named `get` followed by an uppercase letter, with no arguments. Non-null assertions, type assertions and `?.` do not break a chain.

It does not report:

- `getOr` followed by an uppercase letter (`getOrCreate(key)`, `getOrDefault(k, d)`, `getOrThrow()`): these are not getters. A name such as `getOrder()` is a getter.
- a call with arguments: `registry.getOrCreate(key).getName()` and `document.getSelection().getRangeAt(0)` are not chains of getters.
- field access, which is fine for data structures: `ctxt.options.scratchDir.absolutePath`.
- a chain broken by a call that is not a getter, or by a property read.

## Examples

Incorrect:

```ts
const outputDir = ctxt.getOptions().getScratchDir().getAbsolutePath();
```

Correct:

```ts
const stream = ctxt.createScratchFileStream(classFileName);
```

## Options

- `chainLength` (integer, at least 2, default `2`): the number of chained getter calls that is reported. Two is the first call that depends on another object's structure.

## Why there is no autofix

Splitting the chain into temporaries does not remove the coupling: the code still knows the structure of every object along the chain. The remedy moves behaviour into the first object. Whether that is right depends on whether the objects in the chain have behaviour of their own or only hold data, which is a design decision.
