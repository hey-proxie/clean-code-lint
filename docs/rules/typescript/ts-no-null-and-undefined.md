# clean-code/ts-no-null-and-undefined

Let a type say "nothing" in one way: with `null` or with `undefined`, not with both.

- **Config:** `typescript`
- **Fix:** no
- **Catalog entry:** TS-18 in [`docs/catalog-typescript.md`](../../catalog-typescript.md)
- **Source:** *Defect measured in atomaut*, types that allow both null and undefined

## Why it matters

With both, every reader has to check for two empty values and guess whether they mean different things.

## What it reports

- a union that has both, `string | null | undefined`;
- a parameter, field or property marked `?` whose type allows `null`, `body?: string | null`, because `?` already allows `undefined`;
- a mapped type marked `?` whose type allows `null`, `{ [K in Name]?: string | null }`;
- a field that allows `null` in an object type written inside `Partial<…>`, `Partial<{ body: string | null }>`, because `Partial` marks it `?`. It may be a part of the type, as in `Partial<Row & { body: string | null }>`, or be inside `Readonly`.

It does not report:

- a type with only one of the two;
- a `null` further inside the type, as in `labels?: (string | null)[]`;
- an optional method that answers `null`, as in `read?(url: string): string | null`, where the `?` is about the method and not its answer;
- a named type inside `Partial<…>`, as in `Partial<Row>`, which is how a change to a record or the defaults of a test are written: left out means "as it was" and `null` means "none";
- a type called `Partial` that the file declares or imports itself;
- a second empty value that comes from a named type, which only type information shows.

## Examples

Incorrect:

```ts
function wordsIn(body: string | null | undefined): string[] {
  return (body ?? "").split(" ");
}

type Row = { body?: string | null };
```

Correct:

```ts
function wordsIn(body = ""): string[] {
  return body.split(" ");
}

type Row = { body?: string };

const row: Row = { body: answer.body ?? undefined };
```

## When both mean something

In a change to a record, a field left out can mean "keep it" and `null` can mean "clear it". A union with a name for each says so. Where the shape is given from outside, such as an API's request, turn the rule off for that line and say why.

## Why there is no autofix

Which of the two to keep depends on where the value comes from.
