# clean-code/law-of-demeter

Do not call methods on objects returned by other method calls: talk to friends, not to strangers.

- **Config:** `recommended-type-checked`
- **Fix:** none
- **Catalog entry:** OBJ-01
- **Source:** *Clean Code, 2nd Edition*, chapter 12 Objects and Data Structures § The Law of Demeter
- **Type information:** required. The rule reads types through typescript-eslint's `projectService`. Without type information it reports nothing.

## Why it matters

A call that reaches through one object into another depends on how both are built, so a change deep inside breaks code far away.

A method may call its own class, an object it created, an object it was passed, and an object its class holds in a field.

## What it reports

A method call on the result of another method call, `a.b().c()`, when what `b()` returns is an *object*, which hides its data: an instance of a class declared in the project that has methods and non-public state (a `private`, `protected` or `#private` field, or such a parameter property). The object returned by `b()` was not created by the calling code, passed to it, or held in its fields, so it is a stranger.

`registry.getOrCreate(key).add(item)` is reported when `getOrCreate` returns such an object. The `getOrCreate` method itself is never reported.

It does not report:

- **data structures**: interfaces, type aliases, and classes with only public fields. They have no behaviour and expose their structure on purpose, so there is nothing to protect.
- **property access** of any kind (`opts.limits.max`, destructuring), which is how parameter objects are read.
- **fluent APIs**, where `b()` returns the type of `a` (`query.where(x).limit(1).run()`), and static factory methods, where `a` is a class and `b()` returns an instance of it (`Complex.fromRealNumber(1).plus(z)`).
- **types from the TypeScript standard library and `node_modules`**: `Promise`, `Array`, `string`, `Map`, and the classes of the packages the project uses. This covers both the returned type and the method called first: `this.buckets.get(key)?.add(item)` and `items.find(isOpen)?.close()` take an object out of a standard container the code holds, which is how a class keeps the objects in its fields.
- **a free function's result** (`makeBucket().add(item)`): the rule checks the `a.b().c()` shape only.
- a value typed `any` or `unknown`, and a union with any member that is not an object.

## Examples

Incorrect:

```ts
class Bucket {
  private items: string[] = [];
  add(item: string): void {
    this.items.push(item);
  }
}

function put(registry: Registry, key: string, item: string) {
  registry.getOrCreate(key).add(item);
}
```

Correct:

```ts
class Registry {
  private buckets = new Map<string, Bucket>();
  addTo(key: string, item: string): void {
    this.buckets.get(key)?.add(item); // an object held in the class's own field
  }
}

function put(registry: Registry, key: string, item: string) {
  registry.addTo(key, item);
}

function limit(opts: Opts) {
  return opts.limits.max; // a data structure, read through properties
}
```

## Why there is no autofix

The remedy moves behaviour into another class. Tell the object you know to do the job, instead of reaching through it. Which class gets the new method, and what it is called, are design decisions.
