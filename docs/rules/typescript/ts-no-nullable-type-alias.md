# clean-code/ts-no-nullable-type-alias

Give the empty case of an exported type a name, instead of `null` or `undefined`.

- **Config:** `typescript`
- **Fix:** no
- **Catalog entry:** TS-19 in [`docs/catalog-typescript.md`](../../catalog-typescript.md)
- **Source:** *Defect measured in atomaut*, exported types that are something or null

## Why it matters

The name of the type hides that it can be empty, and `null` does not say whether there was nothing, or nothing could be read.

## What it reports

- an exported type that is a union with `null` or `undefined`, `export type Roster = Agent[] | null`;
- the same type exported in a list, `export type { Roster }`.

It does not report:

- `Agent | null` as the type of a parameter, a variable or an answer, where a reader sees that it may be missing;
- a `null` further inside the type, as in `{ body: string | null }` or `(string | null)[]`;
- a type that is not exported;
- a `null` that comes from another named type, which only type information shows.

## Examples

Incorrect:

```ts
/** The agents, or null when they cannot be read. */
export type Roster = Agent[] | null;

/** The verdict, or null when the reviewer gave none. */
export type Verdict = "convinced" | "not convinced" | null;
```

Correct:

```ts
export type Unreadable = { unreadable: string };
export type Roster = Agent[] | Unreadable;

export type Verdict = "convinced" | "not convinced" | "no verdict";
```

## When there is simply none

Export the type without `null`, and write `| null` where the value can be missing:

```ts
export type Person = { id: string; name: string };

export function assigneeOf(ticket: Ticket): Person | null {
  return ticket.assignee;
}
```

## Why there is no autofix

What the empty case is called depends on what it means.
