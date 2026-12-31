# @hey-proxie/clean-code-lint

Lint rules that keep code easy to read and safe to change, for ESLint and Oxlint. The fixes of its own rules keep behaviour unchanged.

The rules catch what makes code hard to read, test and change: names that mislead, functions that do two things, comments that say nothing, and classes that give their insides away. Every report says three things: what is wrong, why it matters, and what to do instead. That makes the reports something a person or a coding agent can act on without looking anything up. Where a rule can fix what it reports without changing how the code behaves, `--fix` does; where no such fix exists, the rule's doc page says why.

- 37 rules of its own, and the built-in rules that check size and shape (function length, parameters, nesting, complexity, file length), with the defaults explained in the [catalog](docs/catalog.md).
- One codebase for ESLint and Oxlint: every rule's tests run under both.
- TypeScript, JavaScript, JSX and TSX.
- 289 rules of `eslint-plugin-unicorn`, each chosen for the clean code principle it protects: no abbreviations, early returns, no hand-written index loops, no hidden mutation, and more.
- An opt-in `ai` config, with five more rules for the habits of AI-generated code. `recommended` does not turn it on.
- Five rules for the TypeScript type system, one of which keeps types in types files, and strict equality. They are in `recommended`, and in a `typescript` config of their own. Opt-in `typescript-extended` and `typescript-extended-type-checked` companions that add typescript-eslint's and `eslint-plugin-promise`'s rules for type assertions, `any`, directives and promises.
- An opt-in `node` config, with four rules for Node's event loop and error model, and a `node-extended` companion that adds four rules of `eslint-plugin-n` and `eslint-plugin-unicorn`.
- An opt-in `browser` config, with 34 rules of `eslint-plugin-unicorn` for code that uses the DOM.
- An opt-in `react` config, with two rules for React state, on `.jsx` and `.tsx` files, and a `react-extended` companion that adds the rules of hooks and the list-key rules.
- An opt-in `jsdoc` config, with `eslint-plugin-jsdoc`'s rules that check doc comments are well-formed, on JavaScript and TypeScript files.
- An opt-in `package-json` config, for ESLint only, which checks that every `package.json` is valid and says which Node versions the code runs on.
- Opt-in `css`, `json` and `html` configs, for ESLint only, with 15, 5 and 42 rules for files that are not JavaScript.

## Requirements

- Node.js 22.18 or later.
- ESLint 10.4 or later, with flat config, **or** Oxlint 1.92 or later.
- With ESLint: typescript-eslint 8.72.1 or later in 8.x, for `recommended` too, since it parses the TypeScript files. `recommended-type-checked` also needs a `tsconfig.json`.
- With Oxlint: nothing else. `eslint-plugin-unicorn` and the three other plugins of `recommended` come with this package, and npm installs the ESLint they ask for with it.
- For `typescript-extended` and `typescript-extended-type-checked` with ESLint only: `eslint-plugin-promise` 7.2 or later. Nothing else needs it, and Oxlint runs the same rule natively. `typescript-extended-type-checked` also needs a `tsconfig.json`.
- For `node-extended` with ESLint only: `eslint-plugin-n` 17 or later, whose rule Oxlint runs natively.
- For `react-extended` with ESLint only: `eslint-plugin-react-hooks` 6 or later, `eslint-plugin-react` 7.37 or later and `eslint-plugin-react-refresh` 0.5 or later. Nothing else needs them, and Oxlint runs the same rules natively.
- For `jsdoc` with ESLint only: `eslint-plugin-jsdoc` 65 or later. Nothing else needs it, and Oxlint runs two of its four rules natively.
- For `package-json`, which needs ESLint: `eslint-plugin-package-json` 1.15 or later. That plugin itself needs Node 22.22.2 or later in 22.x, or 24.15 or later.
- For `css`, which needs ESLint: `@eslint/css` 2.0.1 or later.
- For `json`, which needs ESLint: `@eslint/json` 2.1.2 or later.
- For `html`, which needs ESLint: `@html-eslint/eslint-plugin` 0.70 or later.
- For `markdown`, which needs ESLint: `@eslint/markdown` 9.1 or later.
- For `tanstack-query`: `@tanstack/eslint-plugin-query` 5.109 or later.

## Setup with ESLint

Install the plugin, ESLint and typescript-eslint (the TypeScript parser `recommended` uses for `.ts`, `.mts`, `.cts` and `.tsx` files):

```sh
npm install --save-dev @hey-proxie/clean-code-lint eslint typescript-eslint
```

Then add `recommended` to `eslint.config.js`:

<!-- setup: eslint -->
```js
import cleanCode from "@hey-proxie/clean-code-lint";

export default [...cleanCode.configs.recommended];
```

In a project whose `package.json` does not say `"type": "module"`, name the file `eslint.config.mjs`.

`recommended` applies to `.js`, `.mjs`, `.cjs`, `.jsx`, `.ts`, `.mts`, `.cts` and `.tsx` files. Three rules apply to test files only: `*.test.*`, `*.spec.*` and files under `__tests__/`. Two rules are off in those files: `max-lines-per-function` and `unicorn/no-global-object-property-assignment`. `max-lines` allows 500 lines there, not 300.

### With type information

`recommended-type-checked` is `recommended` plus six rules that need to know the types of values, such as whether a function named `isReady` returns a boolean. It turns on typescript-eslint's project service for TypeScript files, which reads your `tsconfig.json`:

<!-- setup: eslint-type-checked -->
```js
import cleanCode from "@hey-proxie/clean-code-lint";

export default [
  ...cleanCode.configs["recommended-type-checked"],
  {
    files: ["**/*.{ts,mts,cts,tsx}"],
    languageOptions: { parserOptions: { tsconfigRootDir: import.meta.dirname } },
  },
];
```

Type-aware linting is slower, and only ESLint can do it: Oxlint's JavaScript plugins have no type information.

## Setup with Oxlint

Install the plugin and Oxlint. ESLint and typescript-eslint are not needed:

```sh
npm install --save-dev @hey-proxie/clean-code-lint oxlint
```

Then extend `recommended` in `oxlint.config.ts`:

<!-- setup: oxlint -->
```ts
import { recommended } from "@hey-proxie/clean-code-lint/oxlint";

export default { extends: [recommended] };
```

and run `oxlint -c oxlint.config.ts`. The Oxlint config has the same rules as ESLint's `recommended`, under Oxlint's names, and loads this plugin's rules through `jsPlugins`. The five type-aware rules are not in it, nor are `jsdoc`'s `check-param-names` and `no-types`, which Oxlint does not have.

## The rules of `eslint-plugin-unicorn` in `recommended`

`recommended` includes 289 rules of `eslint-plugin-unicorn`. They ask for full names instead of abbreviations, guard clauses instead of nesting, `for…of` instead of index loops, and copies instead of changes to a caller's value. [`docs/catalog-unicorn.md`](docs/catalog-unicorn.md) gives the principle behind each, and the reason for every rule of the plugin that is left out. The plugin comes with this package, so there is nothing to install. If your own config also loads it as `unicorn`, use the same version, because ESLint refuses two different plugins under one name.

In Oxlint the rules are named `unicorn-js/<name>`, because Oxlint reserves `unicorn`.

Ten more rules ask for features that Node 22 does not have, such as `Promise.try()` (Node 24) and `Temporal` (Node 26). They turn on by themselves when `engines.node` in your `package.json` starts at a version that has the feature:

```json
{ "engines": { "node": ">=24" } }
```

The config reads the `package.json` nearest to the folder you run the linter in. Without `engines.node`, none of the ten is on.

Many of these rules have fixes of their own, which `--fix` applies. This package has not reviewed those fixes, so read the diff.

`recommended-type-checked` adds `unicorn/prefer-default-parameters`, which asks for a default parameter in place of `label ?? "none"`. A default does not replace `null`, so the rule is right only when it can see whether a value may be `null`.

## The `ai` config

`ai` is an opt-in config of five rules for the habits AI-generated code brings: comments that narrate code which should describe itself, a `catch` that only logs, stub bodies, emoji, and placeholder strings. Each rule is justified by the habit and the harm it does, in [`docs/catalog-ai.md`](docs/catalog-ai.md). Every `ai` rule is an `error`, and none has a fix. `/** */` doc comments stay allowed.

`ai` stands alone: add it after `recommended`, or use it on its own. In ESLint:

<!-- setup: eslint-ai -->
```js
import cleanCode from "@hey-proxie/clean-code-lint";

export default [...cleanCode.configs.recommended, ...cleanCode.configs.ai];
```

In Oxlint:

<!-- setup: oxlint-ai -->
```ts
import { ai, recommended } from "@hey-proxie/clean-code-lint/oxlint";

export default { extends: [recommended, ai] };
```

`ai-no-placeholder-implementation` and `ai-no-placeholder-values` are off in test files, where stubs and sample values belong. `ai-no-ceremonial-catch` can report a boundary `catch` that only logs, a pattern some teams choose; its [doc page](docs/rules/ai/ai-no-ceremonial-catch.md#where-this-departs-from-its-source) says why, and its `allowSwallow` option keeps that pattern.

## The `typescript` config

`typescript` is a config for the TypeScript type system and for JavaScript's conversions. Its five rules report a definite assignment assertion (`name!: string`), a `/// <amd-dependency />` directive, a `declare module "…"` that augments another module, a type defined outside a types file (`invoice.types.ts`, `index.types.ts` or a shared `types/`), and a type that allows both `null` and `undefined` (`string | null | undefined`), and it turns on ESLint's `eqeqeq` with `"always"`, so `value == null` is reported too. [`docs/catalog-typescript.md`](docs/catalog-typescript.md) says where each one comes from. Every rule is an `error`, and none of the five has a fix. `typescript` applies to the same JavaScript and TypeScript files as `recommended`, and needs nothing that `recommended` does not.

`recommended` includes all of it. Use `typescript` alone if you want these rules and not the rest. In ESLint:

<!-- setup: eslint-typescript -->
```js
import cleanCode from "@hey-proxie/clean-code-lint";

export default [...cleanCode.configs.typescript];
```

In Oxlint:

<!-- setup: oxlint-typescript -->
```ts
import { typescript } from "@hey-proxie/clean-code-lint/oxlint";

export default { extends: [typescript] };
```

`recommended`'s `no-unused-vars` does not report a parameter named with a leading `_`, such as `_event`, which a signature may require but the body never reads (TS-09). It still reports a `_` parameter that is read, and an unused variable, destructured element or caught error with the prefix.

### `typescript-extended`

`typescript-extended` adds two rules of other plugins, each an `error`: typescript-eslint's `consistent-type-assertions` (no type assertions at all), on TypeScript files, and `eslint-plugin-promise`'s `promise/prefer-catch`, which reports a `.then()` given a rejection callback, on every file. It lists them one by one rather than using the plugins' presets.

With ESLint, install `eslint-plugin-promise`, an optional peer dependency that only the two extended configs need:

```sh
npm install --save-dev eslint-plugin-promise
```

and add `typescript-extended` after `recommended`:

<!-- setup: eslint-typescript-extended -->
```js
import cleanCode from "@hey-proxie/clean-code-lint";

export default [...cleanCode.configs.recommended, ...cleanCode.configs["typescript-extended"]];
```

Oxlint runs the same two rules natively, in its `typescript` and `promise` plugins, so nothing more is installed:

<!-- setup: oxlint-typescript-extended -->
```ts
import { recommended, typescriptExtended } from "@hey-proxie/clean-code-lint/oxlint";

export default { extends: [recommended, typescriptExtended] };
```

Turning on Oxlint's `promise` plugin also turns on that plugin's rules in Oxlint's `correctness` category, as warnings, unless your config sets `categories`. `typescript-extended` itself turns on only the five rules above.

### `typescript-extended-type-checked`

`typescript-extended-type-checked` is `typescript-extended` plus two typescript-eslint rules that need type information: `no-floating-promises`, which reports a promise that is neither awaited, returned nor handled, and `switch-exhaustiveness-check`, which reports a `switch` over a union that misses a member. Like `recommended-type-checked`, it turns on typescript-eslint's project service for TypeScript files. Use it in place of `typescript-extended`:

<!-- setup: eslint-typescript-extended-type-checked -->
```js
import cleanCode from "@hey-proxie/clean-code-lint";

export default [
  ...cleanCode.configs.recommended,
  ...cleanCode.configs["typescript-extended-type-checked"],
  {
    files: ["**/*.{ts,mts,cts,tsx}"],
    languageOptions: { parserOptions: { tsconfigRootDir: import.meta.dirname } },
  },
];
```

It has no Oxlint export: Oxlint runs these two rules only with `--type-aware`, and this plugin's Oxlint configs carry no type-aware rules.

## The `node` config

`node` is an opt-in config of four rules for code that runs under Node: a blocking `…Sync()` call in an event or request handler, a function that schedules itself with `process.nextTick()`, a fatal-error handler that logs and keeps the process running, and telling errors apart by their message. [`docs/catalog-node.md`](docs/catalog-node.md) says where each one comes from. Every `node` rule is an `error`, and none has a fix. `node` needs nothing that `recommended` does not.

Add it after `recommended`. In ESLint:

<!-- setup: eslint-node -->
```js
import cleanCode from "@hey-proxie/clean-code-lint";

export default [...cleanCode.configs.recommended, ...cleanCode.configs.node];
```

In Oxlint:

<!-- setup: oxlint-node -->
```ts
import { node, recommended } from "@hey-proxie/clean-code-lint/oxlint";

export default { extends: [recommended, node] };
```

### `node-extended`

`node-extended` adds `eslint-plugin-n`'s `n/handle-callback-err`, which reports a Node-style callback that never checks its error argument, named `err` or `error`. It also adds three rules of `eslint-plugin-unicorn` for Node's own names: `node:path` rather than `path`, `import.meta.dirname` rather than working it out from the URL, and `Buffer.from()` rather than `new Buffer()`. It lists the rules one by one rather than using a preset, and leaves out `n/no-process-exit`, which would report the exit `node-exit-after-fatal-error` asks for, and `n/no-sync`, which would report the startup reads `node-no-sync-in-handler` leaves alone.

With ESLint, install both plugins, which are optional peer dependencies:

```sh
npm install --save-dev eslint-plugin-n
```

and add `node-extended` after `node`:

<!-- setup: eslint-node-extended -->
```js
import cleanCode from "@hey-proxie/clean-code-lint";

export default [...cleanCode.configs.recommended, ...cleanCode.configs.node, ...cleanCode.configs["node-extended"]];
```

Oxlint runs the callback rule natively, as `node/handle-callback-err`, so nothing more is installed:

<!-- setup: oxlint-node-extended -->
```ts
import { node, nodeExtended, recommended } from "@hey-proxie/clean-code-lint/oxlint";

export default { extends: [recommended, node, nodeExtended] };
```

## The `browser` config

`browser` is an opt-in config for code that uses the DOM. It finds a listener that can never be removed, a `preventDefault()` that comes too late, an attribute the browser reads the other way round (`disabled="false"`), HTML built from text, and long ways to say what one DOM call says. [`docs/catalog-browser.md`](docs/catalog-browser.md) lists its rules by what each one protects.

Add `browser` after `recommended`. In ESLint:

<!-- setup: eslint-browser -->
```js
import cleanCode from "@hey-proxie/clean-code-lint";

export default [...cleanCode.configs.recommended, ...cleanCode.configs.browser];
```

In Oxlint:

<!-- setup: oxlint-browser -->
```ts
import { browser, recommended } from "@hey-proxie/clean-code-lint/oxlint";

export default { extends: [recommended, browser] };
```

## The `react` config

`react` is an opt-in config of two rules for React components and hooks: a `useState` or `useReducer` value changed in place, and an empty `useState([])` with no type. [`docs/catalog-react.md`](docs/catalog-react.md) says where each one comes from. `react` applies to `.jsx` and `.tsx` files only, so a project that turns it on gets no React rule on its other files. Every `react` rule is an `error`, and none has a fix. `react` needs nothing that `recommended` does not.

`react` changes no rule of `recommended`. A component or a custom hook is a function, and `max-lines-per-function` still limits it to 12 lines, markup included: the remedy for a large component is to split it, as it is for a large function. A project that finds 12 lines too few for markup can change that rule for `**/*.{jsx,tsx}`, as [Changing a rule](#changing-a-rule) shows.

Add it after `recommended`. In ESLint:

<!-- setup: eslint-react -->
```js
import cleanCode from "@hey-proxie/clean-code-lint";

export default [...cleanCode.configs.recommended, ...cleanCode.configs.react];
```

In Oxlint:

<!-- setup: oxlint-react -->
```ts
import { react, recommended } from "@hey-proxie/clean-code-lint/oxlint";

export default { extends: [recommended, react] };
```

### `react-extended`

`react-extended` adds five rules of other plugins, each an `error`: `react-hooks/rules-of-hooks` and `react-hooks/exhaustive-deps` from `eslint-plugin-react-hooks`, `react/jsx-key` and `react/no-array-index-key` from `eslint-plugin-react`, and `react-refresh/only-export-components` from `eslint-plugin-react-refresh`, so that saving a component keeps the state on screen. It lists them one by one rather than using the plugins' presets, so `exhaustive-deps` is an error, not the preset's warning. The two hooks rules also run on `.js` and `.ts` files whose name starts with `use`, so a custom hook such as `useChecked.ts` is checked; the two `react/` rules run on `.jsx` and `.tsx` files only.

With ESLint, install the three plugins, optional peer dependencies that only `react-extended` needs:

```sh
npm install --save-dev eslint-plugin-react-hooks eslint-plugin-react eslint-plugin-react-refresh
```

and add `react-extended` after `react`:

<!-- setup: eslint-react-extended -->
```js
import cleanCode from "@hey-proxie/clean-code-lint";

export default [...cleanCode.configs.recommended, ...cleanCode.configs.react, ...cleanCode.configs["react-extended"]];
```

Oxlint runs the same five rules natively, in its `react` plugin, so nothing more is installed. There the hooks rules are named `react/rules-of-hooks` and `react/exhaustive-deps`, and the last `react/only-export-components`:

<!-- setup: oxlint-react-extended -->
```ts
import { react, reactExtended, recommended } from "@hey-proxie/clean-code-lint/oxlint";

export default { extends: [recommended, react, reactExtended] };
```

Turning on Oxlint's `react` plugin also turns on that plugin's rules in Oxlint's `correctness` category, as warnings, unless your config sets `categories`. `react-extended` itself turns on only the five rules above.

## The `tanstack-query` config

`tanstack-query` is an opt-in config for a project that uses TanStack Query. It finds a query key that leaves out a value the query uses, a client made inside a component, and code that renders a component more often than it needs. [`docs/catalog-tanstack-query.md`](docs/catalog-tanstack-query.md) lists its eight rules.

Install the plugin, for either linter:

```sh
npm install --save-dev @tanstack/eslint-plugin-query
```

<!-- setup: eslint-tanstack-query -->
```js
import cleanCode from "@hey-proxie/clean-code-lint";

export default [...cleanCode.configs.recommended, ...cleanCode.configs["tanstack-query"]];
```

<!-- setup: oxlint-tanstack-query -->
```ts
import { recommended, tanstackQuery } from "@hey-proxie/clean-code-lint/oxlint";

export default { extends: [recommended, tanstackQuery] };
```

## The `jsdoc` config

`jsdoc` is an opt-in config that checks doc comments are well-formed. A doc comment that is wrong or incomplete misleads every caller who trusts it; [`docs/catalog-jsdoc.md`](docs/catalog-jsdoc.md) gives each rule's reason. It turns on four rules of `eslint-plugin-jsdoc`, each an `error` with its default options, listed one by one rather than using the plugin's presets: `jsdoc/check-param-names` (a `@param` for a parameter the function does not have), `jsdoc/check-tag-names` (a misspelled tag such as `@retrun`) and `jsdoc/empty-tags` (content on a tag that takes none) on JavaScript and TypeScript files, and `jsdoc/no-types` (a `{type}` that repeats the signature) on TypeScript files only, since in JavaScript the comment's type is the only one the code has. It also turns on this plugin's own `jsdoc-names-every-parameter` on JavaScript and TypeScript files: a doc comment names each parameter, in its description as a code span such as `` `first` ``, or with an `@param` tag that describes it. It is not in `recommended`, which uses only ESLint core's rules and this plugin's own.

With ESLint, install `eslint-plugin-jsdoc`, an optional peer dependency that only `jsdoc` needs:

```sh
npm install --save-dev eslint-plugin-jsdoc
```

and add `jsdoc` after `recommended`:

<!-- setup: eslint-jsdoc -->
```js
import cleanCode from "@hey-proxie/clean-code-lint";

export default [...cleanCode.configs.recommended, ...cleanCode.configs.jsdoc];
```

Oxlint runs `jsdoc/check-tag-names` and `jsdoc/empty-tags` natively, in its `jsdoc` plugin, so nothing more is installed, and runs `jsdoc-names-every-parameter` through this plugin's `jsPlugins` entry. It has no `check-param-names` or `no-types`, so those two rules are ESLint only:

<!-- setup: oxlint-jsdoc -->
```ts
import { jsdoc, recommended } from "@hey-proxie/clean-code-lint/oxlint";

export default { extends: [recommended, jsdoc] };
```

## The `package-json` config

`package-json` is an opt-in config for every `package.json`, with two rules of this package and the rules of `eslint-plugin-package-json` that find an invalid field. It asks for `engines.node`, so that a reader, and `recommended`, can tell which language features the code may use:

```json
{ "engines": { "node": ">=24" } }
```

It also reports a key written twice, a comment or a trailing comma, a version or a dependency range npm cannot read, a dependency declared in two places, fields and dependencies out of order, and a dev dependency without an exact version. [`docs/catalog-package-json.md`](docs/catalog-package-json.md) gives the reason for each rule, and for each one left out.

It works in ESLint only, because Oxlint does not lint JSON files. Install `eslint-plugin-package-json`, an optional peer dependency that only `package-json` needs:

```sh
npm install --save-dev eslint-plugin-package-json
```

and add `package-json` to `eslint.config.js`:

<!-- setup: eslint-package-json -->
```js
import cleanCode from "@hey-proxie/clean-code-lint";

export default [...cleanCode.configs.recommended, ...cleanCode.configs["package-json"]];
```

## The `css`, `json`, `html` and `markdown` configs

Four opt-in configs, one for each kind of file. Take the ones you need:

- **`css`** finds what a browser silently skips (`colr: red`), a value the next line resets, `!important`, `transition: all`, and names that are abbreviations.
- **`json`** finds a key written twice, an empty key, and a number that changes when it is read. It leaves `package.json` to the `package-json` config.
- **`html`** finds invalid markup, what stops someone who uses a keyboard or a screen reader, and a security policy that has no effect.
- **`markdown`** finds a link that goes nowhere, a skipped heading level, an image without text, and a table row that is cut off.

[`docs/catalog-files.md`](docs/catalog-files.md) lists the rules by what they protect, and gives the reason for each one left out.

They work in ESLint only, because Oxlint does not lint these files. The plugins are optional peer dependencies. For all four configs:

```sh
npm install --save-dev @eslint/css @eslint/json @html-eslint/eslint-plugin @eslint/markdown
```

<!-- setup: eslint-files -->
```js
import cleanCode from "@hey-proxie/clean-code-lint";

const { recommended, css, json, html, markdown } = cleanCode.configs;

export default [...recommended, ...css, ...json, ...html, ...markdown];
```

## Changing a rule

Every rule is an `error`, and the thresholds are the defaults, with reasons in the [catalog](docs/catalog.md#thresholds-we-chose). To change one, add your own settings after `recommended`. A setting added this way applies to every file. In ESLint that includes test files, where `recommended` turns `max-lines-per-function` off and allows `max-lines` 500, so to change one of those rules, give the entry a `files` or `ignores` of its own.

In ESLint:

<!-- setup: eslint-changed -->
```js
import cleanCode from "@hey-proxie/clean-code-lint";

export default [
  ...cleanCode.configs.recommended,
  {
    rules: {
      "max-params": ["error", { max: 4, countThis: "never" }],
      "clean-code/no-flag-argument": "warn",
      "clean-code/stepdown-order": "off",
    },
  },
];
```

In Oxlint:

<!-- setup: oxlint-changed -->
```ts
import { recommended } from "@hey-proxie/clean-code-lint/oxlint";

export default {
  extends: [recommended],
  rules: {
    "max-params": ["error", { max: 4, countThis: "never" }],
    "clean-code/no-flag-argument": "warn",
    "clean-code/stepdown-order": "off",
  },
};
```

## Fixes

`--fix` applies a rule's fix only where the fix keeps the code doing exactly what it did. Each rule's doc page lists the cases its fix leaves alone; "partial" in the tables below means there are some. A fix never turns an `import type` into a runtime import, never removes a constructor or an overload, and never joins two statements in code written without semicolons. Each fix is tested on its output, on the fixed output reporting nothing more, and, where the code can run, on giving the same results before and after.

The built-in rules keep their own behaviour, including the fixes some of them have. The fixes that `no-unused-vars` offers for unused imports and variables are turned off, because they can remove an import that has side effects.

## Codemods

A fix changes one file. A codemod makes a change that needs several, such as moving a type and mending every import of it.

| Codemod | For the rule | What it does |
| --- | --- | --- |
| `move-types` | [`ts-types-in-types-file`](docs/rules/typescript/ts-types-in-types-file.md) | Moves types to the types file beside their module |
| `full-names` | [`unicorn/name-replacements`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/main/docs/rules/name-replacements.md) | Writes abbreviated names in full, and picks between two meanings by the type |
| `array-sorting` | [`unicorn/no-array-sort`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/main/docs/rules/no-array-sort.md), [`unicorn/require-array-sort-compare`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/main/docs/rules/require-array-sort-compare.md) | Turns `sort()` of a new array into `toSorted()`, and names the order texts are sorted in |
| `document-comments` | [`ai-no-inline-comments`](docs/rules/ai/ai-no-inline-comments.md) | Turns comments above a declaration, and at the top of a file, into doc comments |
| `rstest-imports` | None yet | Takes test functions from `@rstest/core` in place of `node:test` |

Commit your work, then run it in the directory of the project's `tsconfig.json`:

```bash
npx @hey-proxie/clean-code-lint codemod move-types --dry-run
npx @hey-proxie/clean-code-lint codemod move-types
```

Give it paths to change only those files or directories. `--project <file>` names another `tsconfig.json`, and `--inline` also names and moves the shapes written in signatures and assertions. Run `eslint --fix` and your tests after it.

`full-names` renames variables, parameters and types inside one file. `dir` becomes `directory` where it holds text, `res` becomes `response` where its type is one, and what a `catch` gives becomes `error`. It leaves a name whose type does not decide, one that other files use, and the names of properties.

`array-sorting` changes no result. It leaves an array that something else can see, and numbers sorted as texts, which can be a mistake. `toSorted` needs `ES2023` or later as the `lib` or `target` in `tsconfig.json`. With `--compare src/compare-code-units.ts` it passes `compareCodeUnits` from that file wherever texts are sorted without a compare function, and writes the file when it is not there.

`document-comments` keeps every word. It joins a comment to a doc comment right above it that has no tags. A comment at the top of a file becomes its overview, with or without an empty line after it. Below the first line of code, a comment before an empty line is left as it is. So are comments inside functions and at the end of a line, headings drawn with dashes, and code that was commented out.

`rstest-imports` is for a project whose tests rstest runs. `before` and `after` become `beforeAll` and `afterAll`. rstest reads past the `skip` option and runs the test, so `{ skip: reason }` becomes `test.skipIf(Boolean(reason))`. It leaves and lists a file that it cannot change whole: one that uses `mock`, gives `t.skip` a reason, or keeps `skip`, `todo` or `only` in a variable. `--except <glob>` names files to leave alone, such as tests Node runs itself, and can be given more than once.

It needs `typescript` 5.9 or later, `typescript-eslint` and ESLint in the project.

## Rules

Every rule's page says why the rule matters, and where it comes from; an `ai` rule's page names the AI pattern and its harm. Every page says what the rule reports, what it leaves alone, and how its fix works or why it has none.

### In `recommended`

| Rule | What it checks | Fix |
| --- | --- | --- |
| [`error-handling-is-one-thing`](docs/rules/error-handling-is-one-thing.md) | A function that handles errors does nothing else: its `try` comes first and nothing follows the `catch` or `finally`. | no |
| [`fields-first`](docs/rules/fields-first.md) | Declare a class's fields together, above its constructor, methods and accessors. | partial |
| [`loop-variable-in-loop`](docs/rules/loop-variable-in-loop.md) | Declare a loop's control variable in the loop statement instead of before it. | partial |
| [`max-block-statements`](docs/rules/max-block-statements.md) | Keep the blocks inside `if`, `else`, loops, `try`, `catch` and `finally` to one or two statements. | no |
| [`name-length-matches-scope`](docs/rules/name-length-matches-scope.md) | Use one-letter names only for local variables in very short scopes. | no |
| [`no-attribution-comments`](docs/rules/no-attribution-comments.md) | Delete bylines and `@author` tags; version control records who changed what. | partial |
| [`no-command-query-mix`](docs/rules/no-command-query-mix.md) | A function used as a condition either answers something or does something, not both. | no |
| [`no-commented-out-code`](docs/rules/no-commented-out-code.md) | Delete commented-out code; version control keeps it. | yes |
| [`no-complex-condition`](docs/rules/no-complex-condition.md) | Extract a condition that mixes `&&` and `\|\|`, or joins more than three operands, into a named predicate. | no |
| [`no-encodings`](docs/rules/no-encodings.md) | Leave type and scope encodings out of names: no `m_` member prefix, no Hungarian `str`/`sz` prefix, no `I` on interfaces. | partial |
| [`no-flag-argument`](docs/rules/no-flag-argument.md) | Don't pass a boolean flag into a function: it says the function does more than one thing. | partial |
| [`no-getter-chains`](docs/rules/no-getter-chains.md) | Do not chain getter calls through the objects a getter returns. | no |
| [`no-html-in-comments`](docs/rules/no-html-in-comments.md) | Write comments as plain text, without HTML tags or entities. | partial |
| [`no-hybrid-class`](docs/rules/no-hybrid-class.md) | A class is either an object (hidden data, public behaviour) or a data structure (public data, no behaviour), not both. | no |
| [`no-journal-comments`](docs/rules/no-journal-comments.md) | Delete change-log comments; version control keeps the history. | yes |
| [`no-mutable-static-state`](docs/rules/no-mutable-static-state.md) | Methods share state through instance fields, not through static fields they assign. | no |
| [`no-noise-words`](docs/rules/no-noise-words.md) | Leave noise words out of names: `variable`, a suffix that repeats the declared type, and `Manager`, `Processor`, `Data` or `Info` in class names. | no |
| [`no-number-series-names`](docs/rules/no-number-series-names.md) | Make meaningful distinctions: no bindings in one scope that differ only by a trailing number (`list1`, `list2`). | no |
| [`filename-matches-module`](docs/rules/filename-matches-module.md) | Name a file after its one main export: the two names share a word. | no |
| [`max-files-per-directory`](docs/rules/max-files-per-directory.md) | Keep at most 20 code files directly in one directory: put files that belong together in a directory of their own. | no |
| [`no-number-series-paths`](docs/rules/no-number-series-paths.md) | Name files and directories after what they hold: no numbered pieces (`gh-ledger-m2.ts`, `part3/`). | no |
| [`no-vague-paths`](docs/rules/no-vague-paths.md) | Do not call a file or a directory `utils`, `helpers`, `misc` or `common`: say what is in it. | no |
| [`no-overloaded-constructors`](docs/rules/no-overloaded-constructors.md) | Use named static factory methods instead of overloaded constructors. | no |
| [`no-position-markers`](docs/rules/no-position-markers.md) | Remove banner comments made of long runs of punctuation. | yes |
| [`no-protected-fields`](docs/rules/no-protected-fields.md) | Avoid `protected` fields: they let code in other files, in subclasses, depend on a class's variables. | no |
| [`no-pure-delegator`](docs/rules/no-pure-delegator.md) | Don't extract the whole body of a function into another one, leaving a function that only passes its parameters on. | partial |
| [`no-redundant-comments`](docs/rules/no-redundant-comments.md) | Delete doc comments and `@param` tags that only restate the name. | yes |
| [`no-side-effects-in-predicates`](docs/rules/no-side-effects-in-predicates.md) | A function named as a predicate (`is…`, `has…`, `can…`, `should…`) must not assign to anything declared outside it. | no |
| [`no-trivial-accessors`](docs/rules/no-trivial-accessors.md) | Do not push private fields out through trivial getters: hide the implementation behind an abstraction. | no |
| [`one-switch-per-type`](docs/rules/one-switch-per-type.md) | Switch at most once on a class's own type code. | no |
| [`return-boolean-directly`](docs/rules/return-boolean-directly.md) | Return a boolean expression directly instead of branching to `return true` and `return false`. | yes |
| [`stepdown-order`](docs/rules/stepdown-order.md) | Declare a function below the first function that calls it, so the code reads top to bottom (the Stepdown Rule). | partial |

### In `recommended`, for test files only

| Rule | What it checks | Fix |
| --- | --- | --- |
| [`no-disabled-tests`](docs/rules/no-disabled-tests.md) | Don't turn failing tests off; a test that must stay off carries its reason in a comment. | no |
| [`no-shared-test-state`](docs/rules/no-shared-test-state.md) | A test does not assign variables declared outside it, so no test sets up the conditions for the next. | no |
| [`no-source-text-in-tests`](docs/rules/no-source-text-in-tests.md) | A test runs the code it checks, and does not read the code's source as text. | no |
| [`test-asserts`](docs/rules/test-asserts.md) | Every test asserts, so it passes or fails by itself. | no |

### In `recommended-type-checked` only

| Rule | What it checks | Fix |
| --- | --- | --- |
| [`law-of-demeter`](docs/rules/law-of-demeter.md) | Do not call methods on objects returned by other method calls: talk to friends, not to strangers. | no |
| [`no-concrete-inheritance`](docs/rules/no-concrete-inheritance.md) | Do not extend a concrete class of the project, and do not override its concrete methods. | no |
| [`no-container-in-name`](docs/rules/no-container-in-name.md) | Do not end a name in `List`, `Array`, `Map` or `Set` unless the value is that kind of container. | no |
| [`no-subtype-check`](docs/rules/no-subtype-check.md) | Do not test whether a value is a particular subtype of its declared type. | no |
| [`predicate-returns-boolean`](docs/rules/predicate-returns-boolean.md) | A function named as a question (`is`, `has`, `can`, `should`) returns a boolean. | no |

`no-command-query-mix` is in `recommended`; `recommended-type-checked` also turns on its `checkMethodCalls` option.

### In `recommended`, from `eslint-plugin-unicorn`

All from `eslint-plugin-unicorn`. The [catalog](docs/catalog-unicorn.md) lists every rule.

| Entry | Principle | Rules | For example |
| --- | --- | --- | --- |
| EXT-01 | Names say what they mean | 8 | `name-replacements`, `consistent-boolean-name` |
| EXT-02 | Return early and keep the main path flat | 15 | `prefer-early-return`, `prefer-continue` |
| EXT-03 | Conditions are positive and simple | 24 | `no-negated-condition`, `no-nested-ternary` |
| EXT-04 | Declare intent when working with collections | 52 | `no-for-loop`, `prefer-array-find` |
| EXT-05 | No hidden side effects | 15 | `no-array-sort`, `no-top-level-assignment-in-function` |
| EXT-06 | Functions ask for little and do one thing | 9 | `max-nested-calls`, `no-object-as-default-parameter` |
| EXT-07 | Errors keep their meaning | 9 | `prefer-type-error`, `error-message` |
| EXT-08 | Asynchronous code reads top to bottom | 16 | `prefer-await`, `no-await-in-promise-methods` |
| EXT-09 | No dead or needless code | 34 | `no-useless-coercion`, `no-unused-builtin-method-return` |
| EXT-10 | Use the language's own words | 50 | `prefer-structured-clone`, `prefer-string-slice` |
| EXT-11 | Code does what it appears to do | 38 | `require-array-sort-compare`, `no-unsafe-string-replacement` |
| EXT-12 | One way to write it | 19 | `no-barrel-files`, `filename-case` |

### In `recommended`, from other plugins

Each plugin comes with this package. The [catalog](docs/catalog-basics.md#entries-from-small-plugins) says why each rule is on.

| Rule | In Oxlint | Entry |
| --- | --- | --- |
| `simple-import-sort/imports` | `simple-import-sort/imports` | BAS-13 |
| `simple-import-sort/exports` | `simple-import-sort/exports` | BAS-13 |
| `import-x/extensions` | `import-x-js/extensions` | BAS-14 |
| `import-x/no-cycle` | `import/no-cycle` | BAS-16 |
| `@eslint-community/eslint-comments/require-description` | `eslint-comments-js/require-description` | BAS-15 |

### In `ai`

| Rule | What it checks | Fix |
| --- | --- | --- |
| [`ai-no-ceremonial-catch`](docs/rules/ai/ai-no-ceremonial-catch.md) | Don't catch an error only to log it and rethrow it, or only to log it and carry on. | no |
| [`ai-no-emoji`](docs/rules/ai/ai-no-emoji.md) | Keep emoji out of comments, strings and log messages. | no |
| [`ai-no-inline-comments`](docs/rules/ai/ai-no-inline-comments.md) | Say it in the code, not in a comment: only `/** */` doc comments on declarations, a file overview, tool directives and the reason in an empty block stay. | no |
| [`ai-no-placeholder-implementation`](docs/rules/ai/ai-no-placeholder-implementation.md) | Don't ship a function whose body is only a placeholder: `throw new Error("Not implemented")` or a stub return. | no |
| [`ai-no-placeholder-values`](docs/rules/ai/ai-no-placeholder-values.md) | Don't leave placeholder strings such as `"YOUR_API_KEY"` or `"<insert token>"` in the code. | no |

### In `typescript`

| Rule | What it checks | Fix |
| --- | --- | --- |
| [`ts-no-amd-dependency`](docs/rules/typescript/ts-no-amd-dependency.md) | Load a module with `import`, not with a `/// <amd-dependency />` directive. | no |
| [`ts-no-definite-assignment-assertion`](docs/rules/typescript/ts-no-definite-assignment-assertion.md) | Assign a variable or a class field where it is declared, instead of asserting with `!` that it will be. | no |
| [`ts-no-module-augmentation`](docs/rules/typescript/ts-no-module-augmentation.md) | Wrap a module and export the wrapper, instead of augmenting the module with `declare module "…"`. | no |
| [`ts-no-null-and-undefined`](docs/rules/typescript/ts-no-null-and-undefined.md) | Let a type say "nothing" in one way: with `null` or with `undefined`, not with both. | no |
| [`ts-no-nullable-type-alias`](docs/rules/typescript/ts-no-nullable-type-alias.md) | Give the empty case of an exported type a name, instead of `null` or `undefined`. | no |
| [`ts-types-in-types-file`](docs/rules/typescript/ts-types-in-types-file.md) | Define a type in a types file (`invoice.types.ts`, `index.types.ts` or a shared `types/`), and import it where it is used. | no |

`typescript` also turns on ESLint's `eqeqeq`, as `["error", "always"]`, from TS-06; Oxlint runs it natively under the same name.

### In `typescript-extended`

| Rule | Setting | Files | Oxlint | Catalog entry |
| --- | --- | --- | --- | --- |
| `@typescript-eslint/consistent-type-assertions` | `assertionStyle: "never"` | TypeScript | `typescript/consistent-type-assertions` | TS-02 |
| `promise/prefer-catch` | on | every file | `promise/prefer-catch` | TS-11 |

### In `typescript-extended-type-checked`

Everything in `typescript-extended`, and, under ESLint only:

| Rule | Setting | Files | Catalog entry |
| --- | --- | --- | --- |
| `@typescript-eslint/no-floating-promises` | on | TypeScript | TS-10 |
| `@typescript-eslint/switch-exhaustiveness-check` | on | TypeScript | TS-16 |

### In `node`

| Rule | What it checks | Fix |
| --- | --- | --- |
| [`node-exit-after-fatal-error`](docs/rules/node/node-exit-after-fatal-error.md) | A handler for an uncaught exception or an unhandled rejection ends the process; it does not log the error and carry on. | no |
| [`node-no-error-message-matching`](docs/rules/node/node-no-error-message-matching.md) | Tell errors apart by their `code` or their class, not by matching the text of their message. | no |
| [`node-no-recursive-next-tick`](docs/rules/node/node-no-recursive-next-tick.md) | Don't break work up by having a function schedule itself again with `process.nextTick()`. | no |
| [`node-no-sync-in-handler`](docs/rules/node/node-no-sync-in-handler.md) | Don't call a blocking `…Sync()` function inside an event handler or a server's request handler. | no |

### In `node-extended`

| Rule | Setting | Catalog entry |
| --- | --- | --- |
| `n/handle-callback-err` | `^(err\|error)$`; `node/handle-callback-err` in Oxlint | NODE-08 |
| `unicorn/no-new-buffer` | default; `unicorn-js/no-new-buffer` in Oxlint | NODE-11 |
| `unicorn/prefer-import-meta-properties` | default; `unicorn-js/prefer-import-meta-properties` in Oxlint | NODE-12 |
| `unicorn/prefer-node-protocol` | default; `unicorn-js/prefer-node-protocol` in Oxlint | NODE-13 |

### In `browser`

Every rule is one of `eslint-plugin-unicorn`'s, listed in the [catalog](docs/catalog-browser.md).

| Entry | What it protects | Rules |
| --- | --- | --- |
| BRW-01 | An event listener does what it says | 7 |
| BRW-02 | The browser gets values it accepts | 7 |
| BRW-03 | Nothing untrusted gets in or out | 3 |
| BRW-04 | Say it with the DOM's own words | 12 |
| BRW-05 | No needless work | 5 |

### In `css`, `json`, `html` and `markdown`

Every rule comes from another plugin, and is listed in the [catalog](docs/catalog-files.md).

| Entry | What it protects | Rules |
| --- | --- | --- |
| CSS-01 | The browser understands it | 7 |
| CSS-02 | Nothing is written for nothing | 4 |
| CSS-03 | A change stays where it is made | 2 |
| CSS-04 | Names say what they mean | 2 |
| JSN-01 | Every reader gets the same value | 5 |
| HTM-01 | The page is valid | 16 |
| HTM-02 | Everyone can use it | 17 |
| HTM-03 | It is as safe as it looks | 4 |
| HTM-04 | It reads clearly | 5 |
| MDN-01 | Every link and heading leads somewhere | 10 |
| MDN-02 | Everyone can read it | 5 |
| MDN-03 | It shows what was meant | 4 |

### In `react`

| Rule | What it checks | Fix |
| --- | --- | --- |
| [`react-no-state-mutation`](docs/rules/react/react-no-state-mutation.md) | Don't mutate a value from `useState` or `useReducer`; pass a new value to its setter. | no |
| [`react-no-untyped-empty-state`](docs/rules/react/react-no-untyped-empty-state.md) | Give `useState([])` a type argument in a `.tsx` file, so the state is not an array of `any`. | no |

### In `react-extended`

| Rule | Files | Oxlint | Catalog entry |
| --- | --- | --- | --- |
| `react-hooks/rules-of-hooks` | `.jsx`, `.tsx`, and `use*.js`, `use*.ts` | `react/rules-of-hooks` | RCT-01 |
| `react-hooks/exhaustive-deps` | `.jsx`, `.tsx`, and `use*.js`, `use*.ts` | `react/exhaustive-deps` | RCT-02, RCT-03 |
| `react/jsx-key` | `.jsx`, `.tsx` | `react/jsx-key` | RCT-04 |
| `react/no-array-index-key` | `.jsx`, `.tsx` | `react/no-array-index-key` | RCT-04 |
| `react-refresh/only-export-components` | `.jsx`, `.tsx` | `react/only-export-components` | RCT-12 |

### In `tanstack-query`

Every rule comes from `@tanstack/eslint-plugin-query`, and is listed in the [catalog](docs/catalog-tanstack-query.md).

### In `jsdoc`

| Rule | What it checks | Fix |
| --- | --- | --- |
| [`jsdoc-names-every-parameter`](docs/rules/jsdoc/jsdoc-names-every-parameter.md) | A doc comment names every parameter: in its description as a code span, or with an `@param` tag that describes it. | no |

`jsdoc` also turns on these rules of `eslint-plugin-jsdoc`:

| Rule | Files | Oxlint | Catalog entry |
| --- | --- | --- | --- |
| `jsdoc/check-param-names` | every file | none: ESLint only | DOC-01 |
| `jsdoc/check-tag-names` | every file | `jsdoc/check-tag-names` | DOC-02 |
| `jsdoc/empty-tags` | every file | `jsdoc/empty-tags` | DOC-03 |
| `jsdoc/no-types` | TypeScript | none: ESLint only | DOC-04 |

### In `package-json`

| Rule | What it checks | Fix |
| --- | --- | --- |
| [`package-json-node-version`](docs/rules/package-json/package-json-node-version.md) | `engines.node` is a range that names the oldest Node version the code runs on. | no |
| [`package-json-strict-json`](docs/rules/package-json/package-json-strict-json.md) | The file is strict JSON, and no key is written twice. | no |

`package-json` also turns on rules of `eslint-plugin-package-json`, listed in the [catalog](docs/catalog-package-json.md): every `valid-` rule, five `require-` rules, `unique-dependencies`, `no-redundant-files`, `no-redundant-publishConfig`, `specify-peers-locally`, `order-properties`, `sort-collections` and `restrict-dependency-ranges`.

### Built-in rules

`recommended` also turns on these built-in rules, under ESLint and under Oxlint. The catalog gives the reason for each threshold, and [`docs/catalog-basics.md`](docs/catalog-basics.md) the reason for each `BAS` entry:

| Rule | Setting | Catalog entry |
| --- | --- | --- |
| `eqeqeq` | `"always"`: `==` and `!=` are reported, also against `null` | TS-06 |
| `max-params` | 3, not counting a TypeScript `this` parameter | FN-04 |
| `max-lines-per-function` | 12, without blank lines and comments; off in test files | FN-01 |
| `max-depth` | 2 | FN-03 |
| `complexity` | 15 | FN-02 |
| `max-lines` | 300; 500 in test files | FMT-01 |
| `max-classes-per-file` | 1 | CLS-01 |
| `no-unneeded-ternary` | on | CD-01 |
| `no-labels` | on | FH-12 |
| `no-warning-comments` | terms `todo` and `fixme` | CMT-10 |
| `no-param-reassign` | `props: true`, except `acc` and `accumulator` | FH-03 |
| `no-fallthrough` | on | CLS-05 |
| `no-unreachable` | on | HRM-01 |
| `no-unused-vars` | `argsIgnorePattern: "^_"` (TS-09), fixes off; `@typescript-eslint/no-unused-vars` in TypeScript under ESLint | HRM-01 |
| `no-empty` | `allowEmptyCatch: false` | FH-08 |
| `id-denylist` | `l`, `O`, `I`, `klass`, `clazz` | NAM-06, NAM-07 |
| `@typescript-eslint/prefer-for-of` | on; `typescript/prefer-for-of` in Oxlint | CD-04 |
| `for-direction` | on | BAS-01 |
| `no-async-promise-executor` | on | BAS-01 |
| `no-compare-neg-zero` | on | BAS-01 |
| `no-cond-assign` | on | BAS-01 |
| `no-constant-binary-expression` | on | BAS-01 |
| `no-constant-condition` | on | BAS-01 |
| `no-dupe-else-if` | on | BAS-01 |
| `no-duplicate-case` | on | BAS-01 |
| `no-ex-assign` | on | BAS-01 |
| `no-loss-of-precision` | on | BAS-01 |
| `no-self-assign` | on | BAS-01 |
| `no-sparse-arrays` | on | BAS-01 |
| `no-unassigned-vars` | on | BAS-01 |
| `no-unexpected-multiline` | on | BAS-01 |
| `no-unsafe-finally` | on | BAS-01 |
| `no-unsafe-optional-chaining` | on | BAS-01 |
| `require-yield` | on | BAS-01 |
| `use-isnan` | on | BAS-01 |
| `valid-typeof` | on | BAS-01 |
| `no-useless-catch` | on | BAS-02 |
| `preserve-caught-error` | on | BAS-02 |
| `no-debugger` | on | BAS-03 |
| `no-empty-pattern` | on | BAS-03 |
| `no-empty-static-block` | on | BAS-03 |
| `no-extra-boolean-cast` | on | BAS-03 |
| `no-unused-labels` | on | BAS-03 |
| `no-unused-private-class-members` | on | BAS-03 |
| `no-useless-assignment` | on | BAS-03 |
| `no-useless-escape` | on | BAS-03 |
| `no-control-regex` | on | BAS-04 |
| `no-empty-character-class` | on | BAS-04 |
| `no-invalid-regexp` | on | BAS-04 |
| `no-misleading-character-class` | on | BAS-04 |
| `no-regex-spaces` | on | BAS-04 |
| `no-useless-backreference` | on | BAS-04 |
| `no-case-declarations` | on | BAS-05 |
| `no-delete-var` | on | BAS-05 |
| `no-global-assign` | on | BAS-05 |
| `no-irregular-whitespace` | on | BAS-05 |
| `no-nonoctal-decimal-escape` | on | BAS-05 |
| `no-prototype-builtins` | on | BAS-05 |
| `no-shadow-restricted-names` | on | BAS-05 |
| `no-octal` | on; not in Oxlint | BAS-05 |
| `constructor-super` | on, JavaScript files | BAS-06 |
| `getter-return` | on, JavaScript files | BAS-06 |
| `no-class-assign` | on, JavaScript files | BAS-06 |
| `no-const-assign` | on, JavaScript files | BAS-06 |
| `no-dupe-class-members` | on, JavaScript files | BAS-06 |
| `no-dupe-keys` | on, JavaScript files | BAS-06 |
| `no-func-assign` | on, JavaScript files | BAS-06 |
| `no-import-assign` | on, JavaScript files | BAS-06 |
| `no-new-native-nonconstructor` | on, JavaScript files | BAS-06 |
| `no-obj-calls` | on, JavaScript files | BAS-06 |
| `no-redeclare` | on, JavaScript files | BAS-06 |
| `no-setter-return` | on, JavaScript files | BAS-06 |
| `no-this-before-super` | on, JavaScript files | BAS-06 |
| `no-unsafe-negation` | on, JavaScript files | BAS-06 |
| `no-with` | on, JavaScript files | BAS-06 |
| `no-dupe-args` | on, JavaScript files; not in Oxlint | BAS-06 |
| `no-duplicate-imports` | `{ allowSeparateTypeImports: true }` | BAS-07 |
| `@typescript-eslint/consistent-type-imports` | on, TypeScript files; `typescript/consistent-type-imports` in Oxlint | BAS-07 |
| `no-var` | on, TypeScript files | BAS-08 |
| `prefer-const` | on, TypeScript files | BAS-08 |
| `prefer-rest-params` | on, TypeScript files | BAS-08 |
| `prefer-spread` | on, TypeScript files | BAS-08 |
| `@typescript-eslint/ban-ts-comment` | `{ minimumDescriptionLength: 10 }`, TypeScript files; `typescript/ban-ts-comment` in Oxlint | BAS-09 |
| `@typescript-eslint/no-extra-non-null-assertion` | on, TypeScript files; `typescript/no-extra-non-null-assertion` in Oxlint | BAS-09 |
| `@typescript-eslint/no-non-null-asserted-nullish-coalescing` | on, TypeScript files; `typescript/no-non-null-asserted-nullish-coalescing` in Oxlint | BAS-09 |
| `@typescript-eslint/no-non-null-asserted-optional-chain` | on, TypeScript files; `typescript/no-non-null-asserted-optional-chain` in Oxlint | BAS-09 |
| `@typescript-eslint/no-unsafe-declaration-merging` | on, TypeScript files; `typescript/no-unsafe-declaration-merging` in Oxlint | BAS-09 |
| `@typescript-eslint/no-duplicate-enum-values` | on, TypeScript files; `typescript/no-duplicate-enum-values` in Oxlint | BAS-10 |
| `@typescript-eslint/no-empty-object-type` | on, TypeScript files; `typescript/no-empty-object-type` in Oxlint | BAS-10 |
| `@typescript-eslint/no-invalid-void-type` | on, TypeScript files; `typescript/no-invalid-void-type` in Oxlint | BAS-10 |
| `@typescript-eslint/no-misused-new` | on, TypeScript files; `typescript/no-misused-new` in Oxlint | BAS-10 |
| `@typescript-eslint/no-unnecessary-type-constraint` | on, TypeScript files; `typescript/no-unnecessary-type-constraint` in Oxlint | BAS-10 |
| `@typescript-eslint/no-unsafe-function-type` | on, TypeScript files; `typescript/no-unsafe-function-type` in Oxlint | BAS-10 |
| `@typescript-eslint/no-wrapper-object-types` | on, TypeScript files; `typescript/no-wrapper-object-types` in Oxlint | BAS-10 |
| `@typescript-eslint/prefer-as-const` | on, TypeScript files; `typescript/prefer-as-const` in Oxlint | BAS-10 |
| `@typescript-eslint/prefer-literal-enum-member` | on, TypeScript files; `typescript/prefer-literal-enum-member` in Oxlint | BAS-10 |
| `@typescript-eslint/unified-signatures` | on, TypeScript files; `typescript/unified-signatures` in Oxlint | BAS-10 |
| `@typescript-eslint/no-extraneous-class` | on, TypeScript files; `typescript/no-extraneous-class` in Oxlint | BAS-11 |
| `@typescript-eslint/no-namespace` | on, TypeScript files; `typescript/no-namespace` in Oxlint | BAS-11 |
| `@typescript-eslint/no-require-imports` | on, TypeScript files; `typescript/no-require-imports` in Oxlint | BAS-11 |
| `@typescript-eslint/no-this-alias` | on, TypeScript files; `typescript/no-this-alias` in Oxlint | BAS-11 |
| `@typescript-eslint/prefer-namespace-keyword` | on, TypeScript files; `typescript/prefer-namespace-keyword` in Oxlint | BAS-11 |
| `@typescript-eslint/no-array-constructor` | on, TypeScript files; `no-array-constructor` in Oxlint | BAS-12 |
| `@typescript-eslint/no-dynamic-delete` | on, TypeScript files; `typescript/no-dynamic-delete` in Oxlint | BAS-12 |
| `@typescript-eslint/no-unused-expressions` | on, TypeScript files; `no-unused-expressions` in Oxlint | BAS-12 |
| `@typescript-eslint/no-useless-constructor` | on, TypeScript files; `no-useless-constructor` in Oxlint | BAS-12 |
| `@typescript-eslint/no-explicit-any` | on, TypeScript files; `typescript/no-explicit-any` in Oxlint | TS-01 |
| `@typescript-eslint/no-non-null-assertion` | on, TypeScript files; `typescript/no-non-null-assertion` in Oxlint | TS-03 |
| `@typescript-eslint/triple-slash-reference` | `{ path: "never", types: "prefer-import", lib: "never" }`, TypeScript files; `typescript/triple-slash-reference` in Oxlint | TS-13 |

## The catalog

[`docs/catalog.md`](docs/catalog.md) is the record of the rules and where each comes from. It lists each one with its source, and says whether it is checked from syntax, needs type information, is covered by a built-in rule, or cannot be linted, and why. Rules that cannot be linted, such as "one level of abstraction per function", are not in this plugin. The rules `recommended` takes from `eslint-plugin-unicorn` have a catalog of their own, [`docs/catalog-unicorn.md`](docs/catalog-unicorn.md), and so do the `ai` config's, [`docs/catalog-ai.md`](docs/catalog-ai.md), the `typescript` config's, [`docs/catalog-typescript.md`](docs/catalog-typescript.md), the `node` config's, [`docs/catalog-node.md`](docs/catalog-node.md), the `react` config's, [`docs/catalog-react.md`](docs/catalog-react.md), the `jsdoc` config's, [`docs/catalog-jsdoc.md`](docs/catalog-jsdoc.md), the `browser` config's, [`docs/catalog-browser.md`](docs/catalog-browser.md), the `css`, `json` and `html` configs', [`docs/catalog-files.md`](docs/catalog-files.md), and the `package-json` config's, [`docs/catalog-package-json.md`](docs/catalog-package-json.md).

The decisions behind the plugin's shape, such as why `ai` and the language configs are separate from `recommended`, are recorded in [`docs/adr/`](docs/adr/).

## Sources

The rules rest on more than one source, and the catalogs cite each of them:

- *Clean Code, 2nd Edition*, by Robert C. Martin
- *Programming TypeScript*, by Boris Cherny
- *JavaScript: The Definitive Guide*, by David Flanagan
- *Distributed Systems with Node.js*, by Thomas Hunter II
- *Learn React with TypeScript*, by Carl Rippon
- *npm Docs* and *RFC 8259*, for `package.json`

The `ai` rules rest on habits seen in AI-generated code.

## Contributing

[`CONTRIBUTING.md`](CONTRIBUTING.md) explains how a rule is written and tested.

## License

[Apache-2.0](LICENSE)
