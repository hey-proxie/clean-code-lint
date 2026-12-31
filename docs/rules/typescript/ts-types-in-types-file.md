# clean-code/ts-types-in-types-file

Define a type in a types file (`invoice.types.ts`, `index.types.ts` or a shared `types/`), and import it where it is used.

- **Config:** `typescript`
- **Fix:** no
- **Catalog entry:** TS-17 in [`docs/catalog-typescript.md`](../../catalog-typescript.md)
- **Source:** *Defect measured in atomaut*, the same shapes written out in many files

## Why it matters

A shape written among the code hides what the code does: a signature with three types spelled out in it takes longer to read than the function's body. It also has no name to import, so the next file that needs the shape writes it again, and the copies drift apart.

## What it reports

In a file that is not a types file:

- an `interface` or a `type` declaration, exported or not;
- a type that gives a new shape in the place where it is used: an object type (`{ ok: boolean }`), a function type (`(command: string) => number`), a constructor type or a mapped type. It can be in a parameter, a return type, a variable, a class field, a type argument or an assertion. A shape inside another one is part of it, and is not reported again.

A types file is one of these:

| File | For |
| --- | --- |
| `invoice.types.ts` | the types of `invoice.ts` |
| `index.types.ts` | the types a whole directory shares |
| `types.ts`, or any file in a directory called `types`, such as `src/types/` | the types a whole project shares |
| `*.d.ts` | declarations |

The rule applies to test files too. The types of `invoice.test.ts` go in `invoice.types.ts`.

It does not report:

- a use of types that have names, such as `string | null`, `Invoice[]`, `[number, number]` or `Map<string, Invoice>`;
- a type made with `typeof` from a value the same file declares, such as `type Size = (typeof SIZES)[number]`, since moving it would force the file to export the value;
- `declare global` and `declare module "…"`, which add to types that have a home already (`ts-no-module-augmentation` judges the second);
- a class or an `enum`, which are values as well as types.

A types file does not count towards `max-files-per-directory`, so a types file beside each module does not fill the directory up.

## Examples

Incorrect:

```ts
// acceptance-report.ts
export function acceptanceReport(body: string | null, run: (command: string) => number, deps: {
  commandExists?: (token: string) => boolean;
  capabilities?: JobCapabilities;
} = {}): { ok: boolean; lines: string[] } {
```

Correct:

```ts
// acceptance-report.types.ts
import type { JobCapabilities } from "./index.types.ts";

/** Runs one command, and gives its exit code. */
export type CommandRunner = (command: string) => number;

export interface AcceptanceDeps {
  commandExists?: (token: string) => boolean;
  capabilities?: JobCapabilities;
}

export interface AcceptanceReport {
  ok: boolean;
  lines: string[];
}
```

```ts
// acceptance-report.ts
import type { AcceptanceDeps, AcceptanceReport, CommandRunner } from "./acceptance-report.types.ts";

export function acceptanceReport(body: string | null, run: CommandRunner, deps: AcceptanceDeps = {}): AcceptanceReport {
```

## Why there is no autofix

A fix changes one file, and this change needs two. An inline type also needs a name, and whether it belongs to the file, its directory or the whole project is a decision about the design.

## The codemod

The package has a command that makes the change across files:

```bash
npx @hey-proxie/clean-code-lint codemod move-types
```

It moves each named type this rule reports to its types file, with its doc comment, and mends the imports and exports of every file that uses it. A file is left as it was, and named at the end, where the move would cause a type error.

A file that other packages import from keeps exporting the types that leave it. The codemod reads which files those are from `exports`, `main` and `types` in `package.json`. Where it cannot find the source of one of them, each file of that package keeps its exports.

With `--inline` it also gives a name to each shape written where it is used, and moves that too. `report(options: { name: string }): { ok: boolean }` becomes `report(options: ReportOptions): ReportResult`. A shape in an assertion gets a name from its properties, such as `WithId`. Read those names: they are a start, and you know better what a shape is for.
