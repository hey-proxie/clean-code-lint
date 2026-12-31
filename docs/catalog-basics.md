# Catalog: the basic rules of ESLint and typescript-eslint in `recommended`

This catalog is the specification for the rules in `src/basic-rules.ts`. They come from ESLint's `recommended` and typescript-eslint's `strict` presets, and three rules on imports and types are added. A project that turned on this package's `recommended` alone missed all of them, and nothing told it to add those presets.

Each rule is listed by name and neither preset is used, so a new version of ESLint or typescript-eslint cannot change what is reported without a decision here. Every rule is set to `error`. A rule of these presets that is not below was already in `recommended`: `no-empty`, `no-fallthrough`, `no-unreachable` and `no-unused-vars`. Oxlint runs the rules natively. Their fixes are ESLint's and typescript-eslint's own.

Three typescript-eslint rules moved here from `typescript-extended`: `no-explicit-any` (TS-01), `no-non-null-assertion` (TS-03) and `triple-slash-reference` (TS-13). Their entries are in [`catalog-typescript.md`](catalog-typescript.md).

## Entries

### BAS-01 · Code can do what it says

A condition that is always true, a comparison with `NaN` or a loop that counts the wrong way reads as if it works. The mistake is in the text, so nobody should have to find it by running the code.

| Rule | Files | Setting | Oxlint | What it reports |
| --- | --- | --- | --- | --- |
| [`for-direction`](https://eslint.org/docs/latest/rules/for-direction) | every file | on | `for-direction` | Enforce `for` loop update clause moving the counter in the right direction. |
| [`no-async-promise-executor`](https://eslint.org/docs/latest/rules/no-async-promise-executor) | every file | on | `no-async-promise-executor` | Disallow using an async function as a Promise executor. |
| [`no-compare-neg-zero`](https://eslint.org/docs/latest/rules/no-compare-neg-zero) | every file | on | `no-compare-neg-zero` | Disallow comparing against `-0`. |
| [`no-cond-assign`](https://eslint.org/docs/latest/rules/no-cond-assign) | every file | on | `no-cond-assign` | Disallow assignment operators in conditional expressions. |
| [`no-constant-binary-expression`](https://eslint.org/docs/latest/rules/no-constant-binary-expression) | every file | on | `no-constant-binary-expression` | Disallow expressions where the operation doesn't affect the value. |
| [`no-constant-condition`](https://eslint.org/docs/latest/rules/no-constant-condition) | every file | on | `no-constant-condition` | Disallow constant expressions in conditions. |
| [`no-dupe-else-if`](https://eslint.org/docs/latest/rules/no-dupe-else-if) | every file | on | `no-dupe-else-if` | Disallow duplicate conditions in if-else-if chains. |
| [`no-duplicate-case`](https://eslint.org/docs/latest/rules/no-duplicate-case) | every file | on | `no-duplicate-case` | Disallow duplicate case labels. |
| [`no-ex-assign`](https://eslint.org/docs/latest/rules/no-ex-assign) | every file | on | `no-ex-assign` | Disallow reassigning exceptions in `catch` clauses. |
| [`no-loss-of-precision`](https://eslint.org/docs/latest/rules/no-loss-of-precision) | every file | on | `no-loss-of-precision` | Disallow literal numbers that lose precision. |
| [`no-self-assign`](https://eslint.org/docs/latest/rules/no-self-assign) | every file | on | `no-self-assign` | Disallow assignments where both sides are exactly the same. |
| [`no-sparse-arrays`](https://eslint.org/docs/latest/rules/no-sparse-arrays) | every file | on | `no-sparse-arrays` | Disallow sparse arrays. |
| [`no-unassigned-vars`](https://eslint.org/docs/latest/rules/no-unassigned-vars) | every file | on | `no-unassigned-vars` | Disallow `let` or `var` variables that are read but never assigned. |
| [`no-unexpected-multiline`](https://eslint.org/docs/latest/rules/no-unexpected-multiline) | every file | on | `no-unexpected-multiline` | Disallow confusing multiline expressions. |
| [`no-unsafe-finally`](https://eslint.org/docs/latest/rules/no-unsafe-finally) | every file | on | `no-unsafe-finally` | Disallow control flow statements in `finally` blocks. |
| [`no-unsafe-optional-chaining`](https://eslint.org/docs/latest/rules/no-unsafe-optional-chaining) | every file | on | `no-unsafe-optional-chaining` | Disallow use of optional chaining in contexts where the `undefined` value is not allowed. |
| [`require-yield`](https://eslint.org/docs/latest/rules/require-yield) | every file | on | `require-yield` | Require generator functions to contain `yield`. |
| [`use-isnan`](https://eslint.org/docs/latest/rules/use-isnan) | every file | on | `use-isnan` | Require calls to `isNaN()` when checking for `NaN`. |
| [`valid-typeof`](https://eslint.org/docs/latest/rules/valid-typeof) | every file | on | `valid-typeof` | Enforce comparing `typeof` expressions against valid strings. |

### BAS-02 · The first error is kept

An error thrown in place of another one without its `cause` hides what went wrong first. A `catch` that only throws the same error again adds nothing. This backs EXT-07.

| Rule | Files | Setting | Oxlint | What it reports |
| --- | --- | --- | --- | --- |
| [`no-useless-catch`](https://eslint.org/docs/latest/rules/no-useless-catch) | every file | on | `no-useless-catch` | Disallow unnecessary `catch` clauses. |
| [`preserve-caught-error`](https://eslint.org/docs/latest/rules/preserve-caught-error) | every file | on | `preserve-caught-error` | Disallow losing originally caught error when re-throwing custom errors. |

### BAS-03 · Nothing is left over

A `debugger`, a value that is never read or an escape that does nothing makes the reader look for a reason that is not there. This backs EXT-09.

| Rule | Files | Setting | Oxlint | What it reports |
| --- | --- | --- | --- | --- |
| [`no-debugger`](https://eslint.org/docs/latest/rules/no-debugger) | every file | on | `no-debugger` | Disallow the use of `debugger`. |
| [`no-empty-pattern`](https://eslint.org/docs/latest/rules/no-empty-pattern) | every file | on | `no-empty-pattern` | Disallow empty destructuring patterns. |
| [`no-empty-static-block`](https://eslint.org/docs/latest/rules/no-empty-static-block) | every file | on | `no-empty-static-block` | Disallow empty static blocks. |
| [`no-extra-boolean-cast`](https://eslint.org/docs/latest/rules/no-extra-boolean-cast) | every file | on | `no-extra-boolean-cast` | Disallow unnecessary boolean casts. |
| [`no-unused-labels`](https://eslint.org/docs/latest/rules/no-unused-labels) | every file | on | `no-unused-labels` | Disallow unused labels. |
| [`no-unused-private-class-members`](https://eslint.org/docs/latest/rules/no-unused-private-class-members) | every file | on | `no-unused-private-class-members` | Disallow unused private class members. |
| [`no-useless-assignment`](https://eslint.org/docs/latest/rules/no-useless-assignment) | every file | on | `no-useless-assignment` | Disallow variable assignments when the value is not used. |
| [`no-useless-escape`](https://eslint.org/docs/latest/rules/no-useless-escape) | every file | on | `no-useless-escape` | Disallow unnecessary escape characters. |

### BAS-04 · A regular expression matches what it seems to

Each of these patterns is legal, and matches something else than a reader expects.

| Rule | Files | Setting | Oxlint | What it reports |
| --- | --- | --- | --- | --- |
| [`no-control-regex`](https://eslint.org/docs/latest/rules/no-control-regex) | every file | on | `no-control-regex` | Disallow control characters in regular expressions. |
| [`no-empty-character-class`](https://eslint.org/docs/latest/rules/no-empty-character-class) | every file | on | `no-empty-character-class` | Disallow empty character classes in regular expressions. |
| [`no-invalid-regexp`](https://eslint.org/docs/latest/rules/no-invalid-regexp) | every file | on | `no-invalid-regexp` | Disallow invalid regular expression strings in `RegExp` constructors. |
| [`no-misleading-character-class`](https://eslint.org/docs/latest/rules/no-misleading-character-class) | every file | on | `no-misleading-character-class` | Disallow characters which are made with multiple code points in character class syntax. |
| [`no-regex-spaces`](https://eslint.org/docs/latest/rules/no-regex-spaces) | every file | on | `no-regex-spaces` | Disallow multiple spaces in regular expressions. |
| [`no-useless-backreference`](https://eslint.org/docs/latest/rules/no-useless-backreference) | every file | on | `no-useless-backreference` | Disallow useless backreferences in regular expressions. |

### BAS-05 · No name or character that misleads

A variable called `undefined`, a changed global or a space that is not a space makes the code mean something other than what it shows.

| Rule | Files | Setting | Oxlint | What it reports |
| --- | --- | --- | --- | --- |
| [`no-case-declarations`](https://eslint.org/docs/latest/rules/no-case-declarations) | every file | on | `no-case-declarations` | Disallow lexical declarations in case clauses. |
| [`no-delete-var`](https://eslint.org/docs/latest/rules/no-delete-var) | every file | on | `no-delete-var` | Disallow deleting variables. |
| [`no-global-assign`](https://eslint.org/docs/latest/rules/no-global-assign) | every file | on | `no-global-assign` | Disallow assignments to native objects or read-only global variables. |
| [`no-irregular-whitespace`](https://eslint.org/docs/latest/rules/no-irregular-whitespace) | every file | on | `no-irregular-whitespace` | Disallow irregular whitespace. |
| [`no-nonoctal-decimal-escape`](https://eslint.org/docs/latest/rules/no-nonoctal-decimal-escape) | every file | on | `no-nonoctal-decimal-escape` | Disallow `\8` and `\9` escape sequences in string literals. |
| [`no-prototype-builtins`](https://eslint.org/docs/latest/rules/no-prototype-builtins) | every file | on | `no-prototype-builtins` | Disallow calling some `Object.prototype` methods directly on objects. |
| [`no-shadow-restricted-names`](https://eslint.org/docs/latest/rules/no-shadow-restricted-names) | every file | on | `no-shadow-restricted-names` | Disallow identifiers from shadowing restricted names. |
| [`no-octal`](https://eslint.org/docs/latest/rules/no-octal) | every file | on | — | Disallow octal literals. |

### BAS-06 · JavaScript gets the checks TypeScript's compiler makes

A TypeScript file is left out, because its compiler already reports each of these. JavaScript has no compiler to do it. `no-undef` is not here: it needs a project to name its globals.

| Rule | Files | Setting | Oxlint | What it reports |
| --- | --- | --- | --- | --- |
| [`constructor-super`](https://eslint.org/docs/latest/rules/constructor-super) | JavaScript | on | `constructor-super` | Require `super()` calls in constructors. |
| [`getter-return`](https://eslint.org/docs/latest/rules/getter-return) | JavaScript | on | `getter-return` | Enforce `return` statements in getters. |
| [`no-class-assign`](https://eslint.org/docs/latest/rules/no-class-assign) | JavaScript | on | `no-class-assign` | Disallow reassigning class members. |
| [`no-const-assign`](https://eslint.org/docs/latest/rules/no-const-assign) | JavaScript | on | `no-const-assign` | Disallow reassigning `const`, `using`, and `await using` variables. |
| [`no-dupe-class-members`](https://eslint.org/docs/latest/rules/no-dupe-class-members) | JavaScript | on | `no-dupe-class-members` | Disallow duplicate class members. |
| [`no-dupe-keys`](https://eslint.org/docs/latest/rules/no-dupe-keys) | JavaScript | on | `no-dupe-keys` | Disallow duplicate keys in object literals. |
| [`no-func-assign`](https://eslint.org/docs/latest/rules/no-func-assign) | JavaScript | on | `no-func-assign` | Disallow reassigning `function` declarations. |
| [`no-import-assign`](https://eslint.org/docs/latest/rules/no-import-assign) | JavaScript | on | `no-import-assign` | Disallow assigning to imported bindings. |
| [`no-new-native-nonconstructor`](https://eslint.org/docs/latest/rules/no-new-native-nonconstructor) | JavaScript | on | `no-new-native-nonconstructor` | Disallow `new` operators with global non-constructor functions. |
| [`no-obj-calls`](https://eslint.org/docs/latest/rules/no-obj-calls) | JavaScript | on | `no-obj-calls` | Disallow calling global object properties as functions. |
| [`no-redeclare`](https://eslint.org/docs/latest/rules/no-redeclare) | JavaScript | on | `no-redeclare` | Disallow variable redeclaration. |
| [`no-setter-return`](https://eslint.org/docs/latest/rules/no-setter-return) | JavaScript | on | `no-setter-return` | Disallow returning values from setters. |
| [`no-this-before-super`](https://eslint.org/docs/latest/rules/no-this-before-super) | JavaScript | on | `no-this-before-super` | Disallow `this`/`super` before calling `super()` in constructors. |
| [`no-unsafe-negation`](https://eslint.org/docs/latest/rules/no-unsafe-negation) | JavaScript | on | `no-unsafe-negation` | Disallow negating the left operand of relational operators. |
| [`no-with`](https://eslint.org/docs/latest/rules/no-with) | JavaScript | on | `no-with` | Disallow `with` statements. |
| [`no-dupe-args`](https://eslint.org/docs/latest/rules/no-dupe-args) | JavaScript | on | — | Disallow duplicate arguments in `function` definitions. |

### BAS-07 · A module is imported once, and a type as a type

Two imports of one module hide half of what a file depends on. `import type` says that nothing runs. A type import beside a value import of the same module is two statements of different kinds, so `allowSeparateTypeImports` leaves it alone.

| Rule | Files | Setting | Oxlint | What it reports |
| --- | --- | --- | --- | --- |
| [`no-duplicate-imports`](https://eslint.org/docs/latest/rules/no-duplicate-imports) | every file | `{ allowSeparateTypeImports: true }` | `no-duplicate-imports` | Disallow duplicate module imports. |
| [`@typescript-eslint/consistent-type-imports`](https://typescript-eslint.io/rules/consistent-type-imports) | TypeScript | on | `typescript/consistent-type-imports` | Enforce consistent usage of type imports. |

### BAS-08 · Today's words for variables and arguments

`const` says that a name keeps its value, and a rest parameter says that a function takes any number of arguments. This backs EXT-10. TypeScript only, as in typescript-eslint's own preset: a JavaScript file may be a script that runs as it is written.

| Rule | Files | Setting | Oxlint | What it reports |
| --- | --- | --- | --- | --- |
| [`no-var`](https://eslint.org/docs/latest/rules/no-var) | TypeScript | on | `no-var` | Require `let` or `const` instead of `var`. |
| [`prefer-const`](https://eslint.org/docs/latest/rules/prefer-const) | TypeScript | on | `prefer-const` | Require `const` declarations for variables that are never reassigned after declared. |
| [`prefer-rest-params`](https://eslint.org/docs/latest/rules/prefer-rest-params) | TypeScript | on | `prefer-rest-params` | Require rest parameters instead of `arguments`. |
| [`prefer-spread`](https://eslint.org/docs/latest/rules/prefer-spread) | TypeScript | on | `prefer-spread` | Require spread operators instead of `.apply()`. |

### BAS-09 · The compiler's checks stay on

A comment or an assertion that turns the compiler off hides the next mistake on that line too. With TS-01 (`any`), TS-03 (`!`) and TS-13.

| Rule | Files | Setting | Oxlint | What it reports |
| --- | --- | --- | --- | --- |
| [`@typescript-eslint/ban-ts-comment`](https://typescript-eslint.io/rules/ban-ts-comment) | TypeScript | `{ minimumDescriptionLength: 10 }` | `typescript/ban-ts-comment` | Disallow `@ts-<directive>` comments or require descriptions after directives. |
| [`@typescript-eslint/no-extra-non-null-assertion`](https://typescript-eslint.io/rules/no-extra-non-null-assertion) | TypeScript | on | `typescript/no-extra-non-null-assertion` | Disallow extra non-null assertions. |
| [`@typescript-eslint/no-non-null-asserted-nullish-coalescing`](https://typescript-eslint.io/rules/no-non-null-asserted-nullish-coalescing) | TypeScript | on | `typescript/no-non-null-asserted-nullish-coalescing` | Disallow non-null assertions in the left operand of a nullish coalescing operator. |
| [`@typescript-eslint/no-non-null-asserted-optional-chain`](https://typescript-eslint.io/rules/no-non-null-asserted-optional-chain) | TypeScript | on | `typescript/no-non-null-asserted-optional-chain` | Disallow non-null assertions after an optional chain expression. |
| [`@typescript-eslint/no-unsafe-declaration-merging`](https://typescript-eslint.io/rules/no-unsafe-declaration-merging) | TypeScript | on | `typescript/no-unsafe-declaration-merging` | Disallow unsafe declaration merging. |

### BAS-10 · A type says what it means

`{}`, `Function` and `String` look narrow and allow almost anything.

| Rule | Files | Setting | Oxlint | What it reports |
| --- | --- | --- | --- | --- |
| [`@typescript-eslint/no-duplicate-enum-values`](https://typescript-eslint.io/rules/no-duplicate-enum-values) | TypeScript | on | `typescript/no-duplicate-enum-values` | Disallow duplicate enum member values. |
| [`@typescript-eslint/no-empty-object-type`](https://typescript-eslint.io/rules/no-empty-object-type) | TypeScript | on | `typescript/no-empty-object-type` | Disallow accidentally using the "empty object" type. |
| [`@typescript-eslint/no-invalid-void-type`](https://typescript-eslint.io/rules/no-invalid-void-type) | TypeScript | on | `typescript/no-invalid-void-type` | Disallow `void` type outside of generic or return types. |
| [`@typescript-eslint/no-misused-new`](https://typescript-eslint.io/rules/no-misused-new) | TypeScript | on | `typescript/no-misused-new` | Enforce valid definition of `new` and `constructor`. |
| [`@typescript-eslint/no-unnecessary-type-constraint`](https://typescript-eslint.io/rules/no-unnecessary-type-constraint) | TypeScript | on | `typescript/no-unnecessary-type-constraint` | Disallow unnecessary constraints on generic types. |
| [`@typescript-eslint/no-unsafe-function-type`](https://typescript-eslint.io/rules/no-unsafe-function-type) | TypeScript | on | `typescript/no-unsafe-function-type` | Disallow using the unsafe built-in Function type. |
| [`@typescript-eslint/no-wrapper-object-types`](https://typescript-eslint.io/rules/no-wrapper-object-types) | TypeScript | on | `typescript/no-wrapper-object-types` | Disallow using confusing built-in primitive class wrappers. |
| [`@typescript-eslint/prefer-as-const`](https://typescript-eslint.io/rules/prefer-as-const) | TypeScript | on | `typescript/prefer-as-const` | Enforce the use of `as const` over literal type. |
| [`@typescript-eslint/prefer-literal-enum-member`](https://typescript-eslint.io/rules/prefer-literal-enum-member) | TypeScript | on | `typescript/prefer-literal-enum-member` | Require all enum members to be literal values. |
| [`@typescript-eslint/unified-signatures`](https://typescript-eslint.io/rules/unified-signatures) | TypeScript | on | `typescript/unified-signatures` | Disallow two overloads that could be unified into one with a union or an optional/rest parameter. |

### BAS-11 · Modules and plain functions, not older substitutes

A class with only static members and a `namespace` both do what a module does.

| Rule | Files | Setting | Oxlint | What it reports |
| --- | --- | --- | --- | --- |
| [`@typescript-eslint/no-extraneous-class`](https://typescript-eslint.io/rules/no-extraneous-class) | TypeScript | on | `typescript/no-extraneous-class` | Disallow classes used as namespaces. |
| [`@typescript-eslint/no-namespace`](https://typescript-eslint.io/rules/no-namespace) | TypeScript | on | `typescript/no-namespace` | Disallow TypeScript namespaces. |
| [`@typescript-eslint/no-require-imports`](https://typescript-eslint.io/rules/no-require-imports) | TypeScript | on | `typescript/no-require-imports` | Disallow invocation of `require()`. |
| [`@typescript-eslint/no-this-alias`](https://typescript-eslint.io/rules/no-this-alias) | TypeScript | on | `typescript/no-this-alias` | Disallow aliasing `this`. |
| [`@typescript-eslint/prefer-namespace-keyword`](https://typescript-eslint.io/rules/prefer-namespace-keyword) | TypeScript | on | `typescript/prefer-namespace-keyword` | Require using `namespace` keyword over `module` keyword to declare custom TypeScript modules. |

### BAS-12 · Every statement does something

A lone expression, an empty constructor or a computed `delete` is a mistake or a detour.

| Rule | Files | Setting | Oxlint | What it reports |
| --- | --- | --- | --- | --- |
| [`@typescript-eslint/no-array-constructor`](https://typescript-eslint.io/rules/no-array-constructor) | TypeScript | on | `no-array-constructor` | Disallow generic `Array` constructors. |
| [`@typescript-eslint/no-dynamic-delete`](https://typescript-eslint.io/rules/no-dynamic-delete) | TypeScript | on | `typescript/no-dynamic-delete` | Disallow using the `delete` operator on computed key expressions. |
| [`@typescript-eslint/no-unused-expressions`](https://typescript-eslint.io/rules/no-unused-expressions) | TypeScript | on | `no-unused-expressions` | Disallow unused expressions. |
| [`@typescript-eslint/no-useless-constructor`](https://typescript-eslint.io/rules/no-useless-constructor) | TypeScript | on | `no-useless-constructor` | Disallow unnecessary constructors. |

## Entries from small plugins

ESLint has no rule for these, so `recommended` brings the plugins that do. Oxlint loads the same plugins through `jsPlugins`.

### BAS-13 · Imports are in one order

A sorted list has one place for each import, so nobody searches it and two branches rarely conflict in it. The fix sorts it.

| Rule | Files | Setting | Oxlint | What it reports |
| --- | --- | --- | --- | --- |
| [`simple-import-sort/imports`](https://github.com/lydell/eslint-plugin-simple-import-sort#readme) | every file | on | `simple-import-sort/imports` | Imports that are not in order. |
| [`simple-import-sort/exports`](https://github.com/lydell/eslint-plugin-simple-import-sort#readme) | every file | on | `simple-import-sort/exports` | `export … from` statements that are not in order. |

### BAS-14 · An import names the file

Node and the browser load `./load.ts` and not `./load`. With the extension there, a reader and every tool find the file without guessing. A package keeps its own name.

| Rule | Files | Setting | Oxlint | What it reports |
| --- | --- | --- | --- | --- |
| [`import-x/extensions`](https://github.com/un-ts/eslint-plugin-import-x/blob/master/docs/rules/extensions.md) | every file | `"ignorePackages"`, `{ checkTypeImports: true }` | `import-x-js/extensions` | An import of a file without its extension. |

### BAS-15 · Turning a rule off needs a reason

`eslint-disable` without a reason leaves the next reader to guess whether it is still needed.

| Rule | Files | Setting | Oxlint | What it reports |
| --- | --- | --- | --- | --- |
| [`@eslint-community/eslint-comments/require-description`](https://eslint-community.github.io/eslint-plugin-eslint-comments/rules/require-description.html) | every file | on | `eslint-comments-js/require-description` | A comment that turns a rule off and does not say why. |

### BAS-16 · Files do not import each other in a circle

When two files import each other, neither can be read, tested or moved without the other, and which of them runs first depends on who asked. An import of a type alone does not count, because nothing of it is left when the code runs. An `import()` inside a function counts. An imported TypeScript file is read with TypeScript's parser whatever kind of file imports it, so a circle through a `.js` file or an `.astro` page is found too.

| Rule | Files | Setting | Oxlint | What it reports |
| --- | --- | --- | --- | --- |
| [`import-x/no-cycle`](https://github.com/un-ts/eslint-plugin-import-x/blob/master/docs/rules/no-cycle.md) | every file | `{ ignoreExternal: true }` | `import/no-cycle`, its native copy | An import that leads back to the file it stands in. |
