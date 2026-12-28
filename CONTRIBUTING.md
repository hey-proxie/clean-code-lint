# Writing a rule

Every rule in this plugin comes from an entry of [`docs/catalog.md`](docs/catalog.md). The catalog entry is the specification: what the rule reports, what it leaves alone, its threshold, and exactly when its fix applies. A rule does what its entry says, no more and no less. If the entry is wrong or impossible to build as written, change the catalog in the same pull request and say why.

## A rule for `ai` or for `recommended`

A rule earns a place in `recommended` with a reason in our own words and at least one source: a book, a linter's or a language's documentation, or a defect we have measured. Its entry in `docs/catalog.md` records both ([ADR 0005](docs/adr/0005-scoped-name-and-reasons-in-our-own-words.md)). A rule earns a place in the opt-in `ai` config with an AI pattern and its harm instead: a habit that AI-generated code shows, and what that habit costs the people who maintain the code. Its entry goes in [`docs/catalog-ai.md`](docs/catalog-ai.md) ([ADR 0003](docs/adr/0003-ai-config-separate-from-book-rules.md)), and has:

- an **AI pattern** line and a **Harm** line;
- a **Language basis** line: *universal*, or *JS/TS-specific*, with the reason;
- a source only where one supports it; it is not required.

An `ai` rule is named `ai-<name>`, lives in `src/rules/ai/`, is built with `defineAiRule` instead of `defineRule`, and its page is `docs/rules/ai/<rule>.md`. Its messages name the pattern and its harm where another rule's give its `why`. Its page has `## The AI pattern` (with the **Language basis** line) in place of `## Why it matters`, and a rule that contradicts its source has a `## Where this departs from its source` section that explains why. Add it to `AI_RULES` in `src/opt-in-rules.ts`, which builds the `ai` config for both linters, and to the README's "In `ai`" table.

## A rule for `typescript`

A rule earns a place in the `typescript` config, which `recommended` includes, the same way, with a source on TypeScript or JavaScript: its entry in [`docs/catalog-typescript.md`](docs/catalog-typescript.md) quotes *Programming TypeScript*, *Clean Code with TypeScript* or *JavaScript: The Definitive Guide* ([ADR 0004](docs/adr/0004-language-configs-with-extended-companions.md)), or gives the numbers of a defect we have measured, as TS-17 does. Its class is `syntax`: a custom rule that needs only the syntax tree and scope analysis, and runs under both linters.

A `typescript` rule is named `ts-<name>`, lives in `src/rules/typescript/`, is built with `defineTypescriptRule`, and its page is `docs/rules/typescript/<rule>.md`. `defineTypescriptRule` takes the same `why` and `source` as `defineRule`, and a `typescript` rule reports only, with no `fixable`. Its page has the same sections as a `node` rule's. Add the rule to `TYPESCRIPT_RULES` in `src/configs.ts`, which builds the `typescript` config for both linters on `ALL_FILES`, and to the README's "In `typescript`" table. A `built-in` entry, a rule ESLint core has and Oxlint runs natively under the same name, goes in `TYPESCRIPT_BUILT_IN_RULES`.

A `third-party` entry of the catalog is configuration: a typescript-eslint rule that is right for every project goes in `BASIC_TYPESCRIPT_RULES` in `src/basic-rules.ts`, and another in `TYPESCRIPT_EXTENDED_RULES` (by its name without `@typescript-eslint/`, with its setting), or in `TYPESCRIPT_TYPE_CHECKED_RULES` when it needs type information, and an `eslint-plugin-promise` rule in `PROMISE_RULES`. Those lists build ESLint's `typescript-extended` and `typescript-extended-type-checked`, and Oxlint's `typescriptExtended`, whose native `typescript` and `promise` plugins have them as `typescript/<name>` and `promise/<name>`. A rule that needs type information has no Oxlint export (ADR 0002). `eslint-plugin-promise` is an optional peer dependency, loaded only when an extended config is read, so the plain `typescript` config never needs it.

## A basic rule of ESLint or typescript-eslint

The basic rules `recommended` takes from ESLint's and typescript-eslint's own presets are configuration. A rule goes in `src/basic-rules.ts`, under the entry of [`docs/catalog-basics.md`](docs/catalog-basics.md) whose reason it shares, in that entry's table, and in the README's "Built-in rules". List each rule one by one; never turn on a preset. Those lists build the config for both linters.

A rule of a small plugin that `recommended` brings goes in `src/borrowed-rules.ts`. Oxlint loads such a plugin through an entry of this package, which `exports` in `package.json` names.

## A rule of `eslint-plugin-unicorn`

The rules `recommended` takes from `eslint-plugin-unicorn` are configuration ([ADR 0006](docs/adr/0006-unicorn-rules-by-principle-and-language.md)). A rule goes in `UNICORN_READING_RULES` (`src/unicorn/unicorn-reading-rules.ts`) `UNICORN_MEANING_RULES` (`src/unicorn/unicorn-meaning-rules.ts`) or `UNICORN_STYLE_RULES` (`src/unicorn/unicorn-style-rules.ts`), under the entry of [`docs/catalog-unicorn.md`](docs/catalog-unicorn.md) whose principle it protects, and in that entry's table. That list builds the config for both linters. A rule that contradicts one of ours, or belongs to one language or runtime, goes in the catalog's other tables, with the reason. When an upgrade of the plugin adds a rule, a test fails until the catalog places it.

## A rule for `node`

A rule earns a place in the opt-in `node` config the same way, with a source on Node: its entry in [`docs/catalog-node.md`](docs/catalog-node.md) quotes *Distributed Systems with Node.js* or *JavaScript: The Definitive Guide* ([ADR 0004](docs/adr/0004-language-configs-with-extended-companions.md)). Its class is `syntax`: a custom rule that needs only the syntax tree and scope analysis, and runs under both linters.

A `node` rule is named `node-<name>`, lives in `src/rules/node/`, is built with `defineNodeRule` instead of `defineRule`, and its page is `docs/rules/node/<rule>.md`. `defineNodeRule` takes the same `why` and `source` as `defineRule`, and writes the same message. A `node` rule reports only: like an `ai` rule, it has no `fixable`. Its page has the same sections as a `recommended` rule's, with `## Why there is no autofix`. The helpers in `src/rules/node/node-calls.ts` read a call's method and receiver and resolve a function passed by name. Add the rule to `NODE_RULES` in `src/opt-in-rules.ts`, which builds the `node` config for both linters, and to the README's "In `node`" table.

A `third-party` entry of the catalog is configuration, not a rule: it goes in `NODE_EXTENDED_RULES` in `src/opt-in-rules.ts`, or in `NODE_UNICORN_RULES` in `src/unicorn-rules.ts` for a rule of `eslint-plugin-unicorn`, which build the ESLint `node-extended` config, and its native Oxlint name goes in `nodeExtended` in `src/oxlint.ts`. List each rule one by one; never turn on a plugin's preset. The plugin it comes from is an optional peer dependency, loaded only when `node-extended` is read, so the plain `node` config never needs it.

## A rule for `react`

A rule earns a place in the opt-in `react` config the same way, with a source on React: its entry in [`docs/catalog-react.md`](docs/catalog-react.md) cites one, such as *Learn React with TypeScript* ([ADR 0004](docs/adr/0004-language-configs-with-extended-companions.md)). Its class is `syntax`: a custom rule that needs only the syntax tree and scope analysis, and runs under both linters.

A `react` rule is named `react-<name>`, lives in `src/rules/react/`, is built with `defineReactRule`, and its page is `docs/rules/react/<rule>.md`. `defineReactRule` takes the same `why` and `source` as `defineRule`, and a `react` rule reports only, with no `fixable`. Its page has the same sections as a `node` rule's. `hookCalled` in `src/rules/react/react-hooks.ts` reads which hook a call makes, written `useState(…)` or `React.useState(…)`. Add the rule to `REACT_RULES` in `src/opt-in-rules.ts`, which builds the `react` config for both linters on `REACT_FILES` (`.jsx` and `.tsx`), and to the README's "In `react`" table. A `react` rule never overrides a rule of `recommended`: components and hooks keep FN-01's 12 lines.

A `third-party` entry of the catalog is configuration: its rule goes in `REACT_HOOKS_RULES` (from `eslint-plugin-react-hooks`) or `REACT_JSX_RULES` (from `eslint-plugin-react`) in `src/opt-in-rules.ts`, by its name without the plugin's prefix. Those lists build both ESLint's `react-extended` and Oxlint's `reactExtended`, whose native `react` plugin has every one of them as `react/<name>`. The hooks rules apply to `REACT_HOOK_FILES`, which adds the `use*.js` and `use*.ts` files of custom hooks; the `react/` rules to `REACT_FILES` only. Both plugins are optional peer dependencies, loaded only when `react-extended` is read.

## A rule for `package-json`

A rule of this plugin for `package.json` is named `package-json-<name>`, lives in `src/rules/package-json/`, is built with `definePackageJsonRule`, reports only, and has its page in `docs/rules/package-json/`. It runs under ESLint only, on the nodes of `jsonc-eslint-parser`, which `json-nodes.ts` reads, so its tests are in `test/package-json-config.test.ts` and not in the runner the other rules share. Every rule of this config, ours or `eslint-plugin-package-json`'s, goes in `src/package-json-rules.ts` under its entry of [`docs/catalog-package-json.md`](docs/catalog-package-json.md).

## A rule for `jsdoc`

The opt-in `jsdoc` config's entries, in [`docs/catalog-jsdoc.md`](docs/catalog-jsdoc.md), rest on one reason: a document comment can mislead like any other comment. Most are `third-party`: rules of `eslint-plugin-jsdoc`. A `third-party` rule for every file goes in `JSDOC_RULES` in `src/opt-in-rules.ts`, one for TypeScript files only in `JSDOC_TS_RULES`, by its name without `jsdoc/`, and in the README's "In `jsdoc`" table. When Oxlint's native `jsdoc` plugin has it, it also goes in `OXLINT_JSDOC_RULES`, which builds Oxlint's `jsdoc`; when it does not, the catalog and the README say it is ESLint only. `eslint-plugin-jsdoc` is an optional peer dependency, loaded only when `jsdoc` is read.

A `syntax` entry is a rule of this plugin. It is named `jsdoc-<name>`, lives in `src/rules/jsdoc/`, is built with `defineJsdocRule`, and its page is `docs/rules/jsdoc/<rule>.md`. `defineJsdocRule` takes the same `why` and `source` as `defineRule`, and a `jsdoc` rule reports only, with no `fixable`. Its page has the same sections as a `node` rule's. Add the rule to `JSDOC_SYNTAX_RULES` in `src/opt-in-rules.ts`, which adds it to the `jsdoc` config for both linters on `ALL_FILES` (Oxlint loads it through `jsPlugins`, like the `node` config's rules), and to the first table of the README's "In `jsdoc`" section.

## Setup

```sh
pnpm install
pnpm test        # builds, then runs every test under ESLint and Oxlint
pnpm typecheck
pnpm lint
```

Run one rule's tests with `pnpm exec rstest run src/rules/<rule>.test.ts`.

## The four files of a rule

| File | What it holds |
| --- | --- |
| `src/rules/<rule>.ts` | the rule, built with `defineRule` |
| `src/rules/<rule>.test.ts` | its cases, run with `runRuleTests` (or `runTypedRuleTests` for a type-aware rule) |
| `docs/rules/<rule>.md` | its doc page |
| `src/rules/index.ts` | one line that registers it |

Types the rule defines go in a fifth file, `src/rules/<rule>.types.ts`: this repository follows its own `ts-types-in-types-file`.

### The rule

`defineRule` (in `src/lib/define-rule.ts`) takes the rule's name, its `why`, its `source` (the catalog entry, the title and the section) and one `{ problem, refactor }` pair per message. It writes every message as `<problem> Why: <why> Refactor: <refactor>`, so an agent reading a report knows what is wrong, why, and what to do. `problem` may use `{{placeholders}}`.

The `why` is one sentence, up to about 25 words: what goes wrong for the reader or the program when the rule is broken. Write it fresh; do not quote or paraphrase the source, and do not name it. A message whose reason differs from the rule's gives a `why` of its own.

Rules are written once, against the rule API that ESLint and Oxlint share (ADR 0002). In practice:

- Use only `context.sourceCode` (`getText`, `getTokenBefore`/`After`, `getAllComments`, `getCommentsBefore`/`After`, `getScope`, `getDeclaredVariables`, `scopeManager`, `lines`, `text`, `ast`), `context.options`, `context.filename` and `context.report`.
- Never use `context.getSourceCode()`, `context.parserServices` (except in a type-aware rule), `context.languageOptions`, code paths (`onCodePathStart` and friends) or `context.settings`.
- Read nodes with the types in `src/lib/ast.ts` (`asTs<TSESTree.X>(node)`); the listener argument is typed as plain ESTree.
- Put a rule's default threshold in the rule (`defaultOptions` and the schema's `default`), at the catalog's value. The configs set every rule to `"error"` with no options.
- A rule that needs type information sets `requiresTypeChecking: true`, reads `context.sourceCode.parserServices`, and is registered as type-checked. It goes in `recommended-type-checked` only.

### Fixes

Every fix keeps the code doing exactly what it did before. When the catalog lists cases with no fix, the rule reports them without one. Use the helpers in `src/lib/safe-fix.ts`, which implement the catalog's "How fixes stay safe":

- `removeRange` and `semicolonGuard`: removing or moving code never joins two statements in code without semicolons. Use them whenever a fix removes or moves a statement or class member.
- `continuesStatement(previous, next)`: the same check for code a fix inserts somewhere else.
- `removeComment`: deletes a comment without changing how the code around it parses.
- `isDirectiveComment`: a comment no fix may change or remove (`eslint-*`, `@ts-*`, `#__PURE__` and the rest).

A fix must be idempotent, and the fixed code must not be reported again by the same rule.

### The tests

`runRuleTests(name, rule, { valid, invalid })` runs every case under ESLint's `RuleTester` and Oxlint's. Cases default to `file.ts`; set `filename` to `file.js`, `file.jsx`, `file.tsx` or a `*.test.ts` name when the language matters. On top of `RuleTester`'s own checks, it adds for every fix:

1. **the output reports nothing**, which also proves a second `--fix` changes nothing. For a partial fix that leaves a report, list those reports in `outputErrors`.
2. **the code behaves the same before and after**, when the case has `behaviour`: an expression (or a list of them) evaluated after the code and after the output, in fresh contexts. Both must give the same JSON value. Give every fix case a `behaviour` that exercises the changed code with several inputs, including edge cases.

A case that cannot run under Oxlint sets `eslintOnlyBecause` with the reason. Use it only for a real difference between the linters, never to skip a failure in the rule.

Every rule's tests include:

- each "reports" and "does not report" example in its catalog entry,
- the regression cases the catalog's [Regression cases](docs/catalog.md#regression-cases) table assigns to it,
- for a fix: each condition under which the fix does not apply, as a case with `output: null`,
- for a comment rule: a legal header, a regular-expression explanation and a "why" comment that pass (CMT-02), and directive comments left alone.

### The doc page

`docs/rules/<rule>.md` has these sections, in this order:

1. `# clean-code/<rule>`, then the one-line description, then the config, fix, catalog entry and source lines. The source is a short reference, with no quote.
2. `## Why it matters`: a short paragraph in our own words that agrees with the report.
3. `## What it reports`, including what it does not report and why.
4. `## Examples`, incorrect then correct.
5. `## Options`, if the rule has any.
6. `## Fix`, for a rule with a fix: what it does and every case where it does not apply.
7. `## Why there is no autofix`, for a rule with no fix: the reason the catalog approved.

`docs/rules/return-boolean-directly.md` and `docs/rules/no-overloaded-constructors.md` are the models. A test checks that every rule has its page and the right sections.
