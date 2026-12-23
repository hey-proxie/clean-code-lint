# clean-code/node-no-recursive-next-tick

Don't break work up by having a function schedule itself again with `process.nextTick()`.

- **Config:** `node`
- **Fix:** no
- **Catalog entry:** NODE-03 in [`docs/catalog-node.md`](../../catalog-node.md)
- **Source:** *Distributed Systems with Node.js*, Thomas Hunter II, § Event Loop Tips

## Why it matters

Node empties this queue before it does anything else, so a function that keeps refilling it stops all timers, files and requests.

## What it reports

A call `process.nextTick(f)` made inside the body of `f` itself, at any depth, where `f` is the name of the enclosing function declaration, named function expression or `const` function; and `process.nextTick(arguments.callee)`.

It does not report:

- `process.nextTick(f)` where `f` is a different function, or is called from outside `f`;
- `setImmediate(f)` inside `f`, the right way to break up work: one batch, and then the next one with `setImmediate()`;
- a name that, where the call is written, refers to some other binding than the enclosing function, such as a nested variable of the same name, or a `let`.

## Examples

Incorrect:

```js
function drainQueue() {
  processBatch(queue.splice(0, 100));
  if (queue.length > 0) process.nextTick(drainQueue);
}
```

Correct:

```js
function drainQueue() {
  processBatch(queue.splice(0, 100));
  if (queue.length > 0) setImmediate(drainQueue);
}
```

## Why there is no autofix

`setImmediate` is the remedy, but it runs the function in a later phase of the event loop, which changes the order in which other callbacks run.
