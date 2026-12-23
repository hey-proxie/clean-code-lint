# clean-code/node-exit-after-fatal-error

A handler for an uncaught exception or an unhandled rejection ends the process; it does not log the error and carry on.

- **Config:** `node`
- **Fix:** no
- **Catalog entry:** NODE-04 in [`docs/catalog-node.md`](../../catalog-node.md)
- **Source:** *Distributed Systems with Node.js*, Thomas Hunter II, § Exceptions, Rejections, and Emitted Errors

## Why it matters

After an error nobody caught, the process may hold half-finished work and wrong state, and carrying on can damage real data.

Some guides show a handler that only logs. That is the process-wide form of the log-and-swallow `catch` that `ai-no-ceremonial-catch` reports.

## What it reports

A handler passed to `process.on(…)` or `process.once(…)` for `"uncaughtException"` or `"unhandledRejection"`, and a callback passed to `process.setUncaughtExceptionCaptureCallback(…)`, whose body has no path that ends the process: no call of `process.exit(…)` or `process.abort()`, no assignment to `process.exitCode`, and no `throw`. A call inside a callback in the handler counts, so `server.close(() => process.exit(1))` ends the process.

The handler can be written in place, or passed by the name of a function declaration or of a `const` set to a function in the same file.

It does not report:

- a handler that does any of those, including one that logs first and then exits;
- a handler for any other event, or a listener on an object other than `process`.

`eslint-plugin-n`'s `n/no-process-exit` and Oxlint's `unicorn/no-process-exit` would report the exit this rule asks for, so `node-extended` leaves them out.

## Examples

Incorrect:

```js
process.on("uncaughtException", (error) => {
  console.error(error);
});
```

Correct:

```js
process.on("uncaughtException", (error) => {
  console.error(error);
  process.exit(1);
});

process.on("unhandledRejection", (reason) => {
  logger.error(reason);
  server.close(() => process.exit(1));
});
```

## Why there is no autofix

How the process should end, at once or after closing its servers, is the program's decision.
