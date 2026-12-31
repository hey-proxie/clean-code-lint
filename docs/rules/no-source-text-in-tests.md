# clean-code/no-source-text-in-tests

A test runs the code it checks, and does not read the code's source as text.

- **Config:** `recommended` (test files only: `*.test.*`, `*.spec.*`, `__tests__/`)
- **Fix:** none
- **Catalog entry:** TST-09
- **Source:** *Clean Code, 2nd Edition*, chapter 15 Clean Tests

## Why it matters

A test that matches source text checks how the code is written. It fails when the code is renamed or reformatted and still works. It passes when the line is there but never runs.

## What it reports

A call to `readFileSync` or `readFile`, on its own or as a method (`fs.readFileSync`), whose path is both:

- **to a program file:** a text in the path ends in `.ts`, `.tsx`, `.js`, `.jsx`, `.mts`, `.mjs`, `.cts` or `.cjs`, and
- **in the repository:** the path is made from `import.meta`, `__dirname` or `__filename`.

A `const` of the same file that the path names is read too, so `readFileSync(join(ROOT, "src/cart.ts"))` is reported when `ROOT` is made from `import.meta.url`.

It does not report:

- a file the test wrote itself, such as one in a temporary folder,
- a declaration file (`.d.ts`) or a minified file (`.min.js`),
- a path with a folder named `dist`, `build`, `out`, `coverage`, `node_modules`, `vendor`, `fixture`, `fixtures`, `__fixtures__`, `test-data`, `testdata` or `__snapshots__`,
- a path that comes from a parameter, an import, a destructured value or a `let`, which cannot be told from the file alone,
- a read through a helper function of your own.

## Examples

Incorrect:

```ts
const server = readFileSync(new URL("./server.ts", import.meta.url), "utf8");

test("a finished capture is no longer in progress", () => {
  assert.match(server, /finally \{ busy = false; inFlight = null; \}/);
});
```

Correct:

```ts
import { progress, runCapture } from "./server.ts";

test("a finished capture is no longer in progress", async () => {
  await runCapture({ reader: standInReader });
  assert.deepEqual(progress(), { busy: false, capturing: null });
});
```

When the code needs something a test cannot run, such as a browser, pass that in and give the test a stand-in.

A check on how code is written, such as "no file here imports the database", is better as a lint rule: it reads the code itself and not its text, and it reports the line.

## Why there is no autofix

The test has to be written again, against what the code does.
