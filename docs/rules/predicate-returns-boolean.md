# clean-code/predicate-returns-boolean

A function named as a question (`is`, `has`, `can`, `should`) returns a boolean.

- **Config:** `recommended-type-checked`
- **Fix:** none
- **Catalog entry:** NAM-12 (the type half; `no-side-effects-in-predicates` is the syntax half)
- **Source:** *Clean Code, 2nd Edition*, Appendix, The Clean Code Debate
- **Type information:** required. The rule reads types through typescript-eslint's `projectService`. Without type information it reports nothing.

## Why it matters

A name like `isReady` promises yes or no; any other value makes callers guess what counts as true.

## What it reports

A function, method, getter, arrow function or object method named `is`, `has`, `can` or `should` followed by an uppercase letter (`isEmpty`, `hasUser`), whose return type is not `boolean`. These count as boolean: `boolean`, `true`, `false`, a type predicate (`value is string`), and a promise of any of them (an `async` predicate). `boolean | undefined`, `void` and `number` do not.

It does not report:

- a setter: `set isOpen(value)` is named for its property.
- a function that returns `never` or `any`.
- a member of an object whose type already declares that name (`const host: CodeHost = { canPush: ... }`): the type chose the name, so that is where to change it.
- a name where the prefix is not followed by a new word: `island`, `hash`, `canonical`, `shoulder`.

## Examples

Incorrect:

```ts
function hasUser(users: User[], id: number) {
  return users.find((user) => user.id === id); // User | undefined
}

class Cart {
  isEmpty() {
    return this.items.length; // number
  }
}
```

Correct:

```ts
function findUser(users: User[], id: number) {
  return users.find((user) => user.id === id);
}

class Cart {
  isEmpty(): boolean {
    return this.items.length === 0;
  }
}
```

## Why there is no autofix

The fix needs either a new name, which has to say what the value is, or a different return type, which changes what every caller receives.
