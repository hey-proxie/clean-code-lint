# Catalog: the rules of `eslint-plugin-unicorn` in `recommended`, clean code in everyday JavaScript and TypeScript

This catalog is the specification for the part of `recommended` that comes from `eslint-plugin-unicorn`. It takes the rules of `eslint-plugin-unicorn` that protect a clean code principle and are about the language itself, not about Node, the browser or another file type. They apply to the same files as the rest of `recommended` (`ALL_FILES` in `src/configs.ts`). [ADR 0006](adr/0006-unicorn-rules-by-principle-and-language.md) records why the rules are split this way.

**The test for each rule is which principle it protects**, not how many reports it makes. Many of these principles are in [`docs/catalog.md`](catalog.md) as "not lintable" as a whole: no linter can tell whether a name reveals its intent. These rules check a part of one that can be seen in the code, such as an abbreviation in a name.

`eslint-plugin-unicorn` 81.0.2 has 386 rules, and this catalog places every one: 289 are always on in `recommended`, 1 is on only [with type information](#with-type-information), 10 are on [for newer Node versions](#for-newer-node-versions), 32 are [left out, with the reason](#left-out), and 54 [belong to another language or runtime](#for-other-configs). A test fails when a new version of the plugin adds a rule that is not placed here.

Every rule is set to `error` with its default options, except the five under [Settings](#settings) and the one that is off in test files (EXT-05). The plugin's own fixes apply under `--fix`. This package's promise that a fix keeps behaviour unchanged covers its own rules; it does not cover these, so read the diff after a fix.

ESLint names the rules `unicorn/<name>`. Oxlint reserves that name for its native copy, which has only some of the rules, so there the same plugin loads through `jsPlugins` as `unicorn-js/<name>`, with every rule.

## The rule set at a glance

| Entry | Principle | Entries of `catalog.md` | Rules |
| --- | --- | --- | --- |
| EXT-01 | Names say what they mean | NAM-01, NAM-12, NAM-14, NAM-15, NAM-16 | 8 |
| EXT-02 | Return early and keep the main path flat | FN-03, FN-05, CD-02, FMT-05 | 15 |
| EXT-03 | Conditions are positive and simple | ONE-04, CD-01, FP-02 | 24 |
| EXT-04 | Declare intent when working with collections | CD-04, CD-06 | 52 |
| EXT-05 | No hidden side effects | FH-02, FH-04, FH-11, HRM-02 | 15 |
| EXT-06 | Functions ask for little and do one thing | FN-04, FN-06, NAM-22 | 9 |
| EXT-07 | Errors keep their meaning | FH-05, FH-07, FH-08 | 9 |
| EXT-08 | Asynchronous code reads top to bottom | CD-06 | 16 |
| EXT-09 | No dead or needless code | HRM-01, CD-06, FP-06 | 34 |
| EXT-10 | Use the language's own words | CD-06, FP-02, FP-03 | 50 |
| EXT-11 | Code does what it appears to do | — | 38 |
| EXT-12 | One way to write it | FMT-08 | 19 |

## Entries

### EXT-01 · Names say what they mean

- **Principle:** NAM-01, NAM-12, NAM-14, NAM-15, NAM-16.
- **Why:** A reader should not have to expand an abbreviation, guess whether a name is a yes/no question, or learn two names for one thing.

| Rule | What it asks for |
| --- | --- |
| `unicorn/name-replacements` | Enforce replacements for variable, property, and filenames. |
| `unicorn/catch-error-name` | Enforce a specific parameter name in catch clauses. |
| `unicorn/consistent-boolean-name` | Enforce consistent naming for boolean names. |
| `unicorn/consistent-compound-words` | Enforce consistent spelling of compound words in identifiers. |
| `unicorn/consistent-tuple-labels` | Enforce consistent labels on tuple type elements. |
| `unicorn/no-anonymous-default-export` | Disallow anonymous functions and classes as the default export. |
| `unicorn/no-named-default` | Disallow named usage of default import and export. |
| `unicorn/no-non-function-verb-prefix` | Disallow non-function values with function-style verb prefixes. |

### EXT-02 · Return early and keep the main path flat

- **Principle:** FN-03, FN-05, CD-02, FMT-05.
- **Why:** Special cases leave first, so the main path reads straight down without nesting, and each variable is declared where it is used.

| Rule | What it asks for |
| --- | --- |
| `unicorn/prefer-early-return` | Prefer early returns over conditionals wrapping the remainder of the function body. |
| `unicorn/prefer-continue` | Prefer early continues over conditionals wrapping the remainder of the loop body. |
| `unicorn/prefer-combined-guards` | Prefer combining consecutive guards with identical exit statements. |
| `unicorn/prefer-else-if` | Prefer `else if` over adjacent `if` statements with related conditions. |
| `unicorn/prefer-hoisting-branch-code` | Prefer moving code shared by all branches of an `if` statement out of the branches. |
| `unicorn/prefer-smaller-scope` | Prefer declaring variables and type aliases in the smallest possible scope. |
| `unicorn/prefer-while-loop-condition` | Prefer putting the condition in the while statement. |
| `unicorn/prefer-block-statement-over-iife` | Prefer block statements over IIFEs used only for scoping. |
| `unicorn/no-break-in-nested-loop` | Disallow `break` and optionally `continue` in nested loops and switches inside loops. |
| `unicorn/no-declarations-before-early-exit` | Disallow declarations before conditional early exits when they are only used after the exit. |
| `unicorn/no-duplicate-if-branches` | Disallow duplicate adjacent branches in if chains. |
| `unicorn/no-lonely-if` | Disallow `if` statements as the only statement in `if` blocks without `else`. |
| `unicorn/no-useless-continue` | Disallow useless `continue` statements. |
| `unicorn/no-useless-else` | Disallow `else` after a statement that exits. |
| `unicorn/no-useless-switch-case` | Disallow useless case in switch statements. |

### EXT-03 · Conditions are positive and simple

- **Principle:** ONE-04, CD-01, FP-02.
- **Why:** A condition should say what is true. Double negatives, nested ternaries and comparisons that repeat each other make the reader work it out.

| Rule | What it asks for |
| --- | --- |
| `unicorn/consistent-existence-index-check` | Enforce consistent style for element existence checks with `indexOf()`, `lastIndexOf()`, `findIndex()`, and `findLastIndex()`. |
| `unicorn/consistent-optional-chaining` | Enforce consistent optional chaining for same-base member access. |
| `unicorn/explicit-length-check` | Enforce explicitly comparing the `length` or `size` property of a value. |
| `unicorn/no-double-comparison` | Disallow two comparisons of the same operands that can be combined into one. |
| `unicorn/no-duplicate-logical-operands` | Disallow adjacent duplicate operands in logical expressions. |
| `unicorn/no-negated-array-predicate` | Disallow negated array predicate calls. |
| `unicorn/no-negated-comparison` | Disallow negated comparisons. |
| `unicorn/no-negated-condition` | Disallow negated conditions. |
| `unicorn/no-negation-in-equality-check` | Disallow negated expression in equality check. |
| `unicorn/no-nested-ternary` | Disallow nested ternary expressions. |
| `unicorn/no-redundant-comparison` | Disallow comparisons made redundant by an equality check in the same logical AND. |
| `unicorn/no-subtraction-comparison` | Prefer comparing values directly over subtracting and comparing to `0`. |
| `unicorn/no-typeof-undefined` | Disallow comparing `undefined` using `typeof`. |
| `unicorn/no-unnecessary-boolean-comparison` | Disallow unnecessary comparisons against boolean literals. |
| `unicorn/no-unnecessary-nested-ternary` | Disallow unnecessary nested ternary expressions. |
| `unicorn/no-useless-boolean-cast` | Disallow unnecessary `Boolean()` and `!!` casts in array predicate callbacks. |
| `unicorn/no-useless-length-check` | Disallow useless array length check. |
| `unicorn/no-useless-logical-operand` | Disallow unnecessary operands in logical expressions involving boolean literals. |
| `unicorn/prefer-includes-over-repeated-comparisons` | Prefer `.includes()` over repeated equality comparisons. |
| `unicorn/prefer-logical-operator-over-ternary` | Prefer using a logical operator over a ternary. |
| `unicorn/prefer-minimal-ternary` | Prefer moving ternaries into the minimal varying part of an expression. |
| `unicorn/prefer-simple-condition-first` | Prefer simple conditions first in logical expressions. |
| `unicorn/prefer-simplified-conditions` | Prefer simplified conditions. |
| `unicorn/prefer-switch` | Prefer `switch` over multiple `else-if`: three or more that compare one value. |

### EXT-04 · Declare intent when working with collections

- **Principle:** CD-04, CD-06.
- **Why:** Name the operation (find, some, flat, group) instead of spelling out its steps. A hand-written index loop is where off-by-one defects hide.

| Rule | What it asks for |
| --- | --- |
| `unicorn/no-array-concat-in-loop` | Disallow array accumulation with `Array#concat()` in loops. |
| `unicorn/no-array-from-fill` | Disallow `.fill()` after `Array.from({length: …})`. |
| `unicorn/no-array-method-this-argument` | Disallow using the `this` argument in array methods. |
| `unicorn/no-array-reduce` | Disallow `Array#reduce()` and `Array#reduceRight()`. |
| `unicorn/no-array-sort-for-min-max` | Disallow sorting arrays to get the minimum or maximum value. |
| `unicorn/no-confusing-array-splice` | Disallow confusing uses of `Array#{splice,toSpliced}()`. |
| `unicorn/no-confusing-array-with` | Disallow confusing uses of `Array#with()`. |
| `unicorn/no-duplicate-loops` | Disallow `.map()` and `.filter()` in `for…of` and `for await…of` loop headers. |
| `unicorn/no-for-each` | Prefer `for…of` over the `forEach` method. |
| `unicorn/no-for-loop` | Do not use a `for` loop that can be replaced with a `for-of` loop. |
| `unicorn/no-magic-array-flat-depth` | Disallow a magic number as the `depth` argument in `Array#flat(…).`. |
| `unicorn/no-new-array` | Disallow `new Array()`. |
| `unicorn/no-unnecessary-array-flat-depth` | Disallow using `1` as the `depth` argument of `Array#flat()`. |
| `unicorn/no-unnecessary-array-flat-map` | Disallow unnecessary use of `Array#flatMap()`. |
| `unicorn/no-unnecessary-array-splice-count` | Disallow using `.length` or `Infinity` as the `deleteCount` or `skipCount` argument of `Array#{splice,toSpliced}()`. |
| `unicorn/no-unnecessary-slice-end` | Disallow using `.length` or `Infinity` as the `end` argument of `{Array,String,TypedArray}#slice()`. |
| `unicorn/no-unnecessary-splice` | Disallow `Array#splice()` when simpler alternatives exist. |
| `unicorn/no-unreadable-for-of-expression` | Disallow unreadable iterable expressions in `for…of` and `for await…of` loop headers. |
| `unicorn/no-useless-iterator-to-array` | Disallow unnecessary `.toArray()` on iterators. |
| `unicorn/no-useless-spread` | Disallow unnecessary spread. |
| `unicorn/prefer-array-find` | Prefer `.find(…)` and `.findLast(…)` over the first or last element from `.filter(…)`. |
| `unicorn/prefer-array-flat` | Prefer `Array#flat()` over legacy techniques to flatten arrays. |
| `unicorn/prefer-array-flat-map` | Prefer `.flatMap(…)` over `.map(…).flat()` and `.filter(…).flatMap(…)`. |
| `unicorn/prefer-array-from-async` | Prefer `Array.fromAsync()` over array accumulation loops. |
| `unicorn/prefer-array-from-map` | Prefer using the `Array.from()` mapping function argument. |
| `unicorn/prefer-array-from-range` | Prefer `Array.from({length}, …)` when creating range arrays. |
| `unicorn/prefer-array-index-of` | Prefer `Array#{indexOf,lastIndexOf}()` over `Array#{findIndex,findLastIndex}()` when looking for the index of an item. |
| `unicorn/prefer-array-iterable-methods` | Prefer iterating an array directly or with `Array#keys()` over `Array#entries()` when the index or value is unused. |
| `unicorn/prefer-array-last-methods` | Prefer last-oriented array methods over `Array#reverse()` or `Array#toReversed()` followed by a method. |
| `unicorn/prefer-array-slice` | Prefer `Array#slice()` over `Array#splice()` when reading from the returned array. |
| `unicorn/prefer-array-some` | Prefer `.some(…)` over `.filter(…).length` check and `.{find,findLast,findIndex,findLastIndex}(…)`. |
| `unicorn/prefer-at` | Prefer `.at()` method for index access and `String#charAt()`. |
| `unicorn/prefer-direct-iteration` | Prefer direct iteration over default iterator method calls. |
| `unicorn/prefer-group-by` | Prefer `Object.groupBy()` or `Map.groupBy()` over manual grouping. |
| `unicorn/prefer-has-check` | Prefer `.has()` when checking existence. |
| `unicorn/prefer-includes` | Prefer `.includes()` over `.indexOf()`, `.lastIndexOf()`, and `Array#some()` when checking for existence or non-existence. |
| `unicorn/prefer-iterable-in-constructor` | Prefer passing iterables directly to constructors instead of filling empty collections. |
| `unicorn/prefer-iterator-helpers` | Prefer iterator helpers over temporary arrays from iterators. |
| `unicorn/prefer-iterator-to-array` | Prefer `Iterator#toArray()` over temporary arrays from iterator spreads. |
| `unicorn/prefer-iterator-to-array-at-end` | Prefer moving `.toArray()` to the end of iterator helper chains. |
| `unicorn/prefer-map-from-entries` | Prefer `new Map()` over `Object.fromEntries()` when using the result as a map. |
| `unicorn/prefer-map-get` | Prefer reusing the result of `Map#get()` when checking and reading an entry. |
| `unicorn/prefer-negative-index` | Prefer negative index over `.length - index` when possible. |
| `unicorn/prefer-object-from-entries` | Prefer using `Object.fromEntries(…)` to transform a list of key-value pairs into an object. |
| `unicorn/prefer-object-iterable-methods` | Prefer the most specific `Object` iterable method. |
| `unicorn/prefer-set-has` | Prefer `Set#has()` over `Array#includes()` when checking for existence or non-existence. |
| `unicorn/prefer-set-methods` | Prefer `Set` methods for Set operations. |
| `unicorn/prefer-set-size` | Prefer using `Set#size` instead of `Array#length`. |
| `unicorn/prefer-simple-sort-comparator` | Prefer a simple comparison function for `Array#sort()`. |
| `unicorn/prefer-single-array-predicate` | Prefer a single `Array#some()` or `Array#every()` with a combined predicate. |
| `unicorn/prefer-single-call` | Enforce combining multiple `Array#{push,unshift}()`, `Element#classList.{add,remove}()`, and `importScripts()` into one call. |
| `unicorn/prefer-spread` | Prefer the spread operator over `Array.from(…)`, `Array#concat(…)`, `Array#{slice,toSpliced}()`, and trivial `for…of` copies. |

### EXT-05 · No hidden side effects

- **Principle:** FH-02, FH-04, FH-11, HRM-02.
- **Why:** A function that changes its caller's array, a module variable or a global affects code the reader is not looking at.

| Rule | What it asks for |
| --- | --- |
| `unicorn/no-array-fill-with-reference-type` | Disallow using reference values as `Array#fill()` values. |
| `unicorn/no-array-reverse` | Prefer `Array#toReversed()` over `Array#reverse()`. |
| `unicorn/no-array-sort` | Prefer `Array#toSorted()` over `Array#sort()`. |
| `unicorn/no-array-splice` | Prefer `Array#toSpliced()` over `Array#splice()`. |
| `unicorn/no-error-property-assignment` | Disallow assigning to built-in error properties. |
| `unicorn/no-exports-in-scripts` | Disallow exports in scripts. |
| `unicorn/no-global-object-property-assignment` | Disallow assigning properties on the global object. Off in test files, as [its page](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/main/docs/rules/no-global-object-property-assignment.md) advises: a test swaps a global, such as `fetch`, for a stand-in and puts it back. |
| `unicorn/no-immediate-mutation` | Disallow immediate mutation after assignment and initialization immediately after declaration. |
| `unicorn/no-loop-iterable-mutation` | Disallow mutating a loop iterable during iteration. |
| `unicorn/no-process-exit` | Disallow `process.exit()` in code that others import. A script with a `#!` line, a process event handler and a worker may still exit, so NODE-04's exit after a fatal error stays right. |
| `unicorn/no-return-array-push` | Disallow using the return value of `Array#push()` and `Array#unshift()`. |
| `unicorn/no-this-assignment` | Disallow assigning `this` to a variable. |
| `unicorn/no-this-outside-of-class` | Disallow `this` outside of classes. |
| `unicorn/no-top-level-assignment-in-function` | Disallow assigning to top-level variables from inside functions. |
| `unicorn/no-top-level-side-effects` | Disallow top-level side effects in exported modules. |

### EXT-06 · Functions ask for little and do one thing

- **Principle:** FN-04, FN-06, NAM-22.
- **Why:** Each parameter, default and nested call is something the reader has to hold in mind.

| Rule | What it asks for |
| --- | --- |
| `unicorn/consistent-function-scoping` | Move function definitions to the highest possible scope. |
| `unicorn/max-nested-calls` | Limit the depth of nested calls. |
| `unicorn/no-object-as-default-parameter` | Disallow the use of objects as default parameters. |
| `unicorn/no-repeated-call-wrappers` | Disallow repeating the same wrapper at every call to a function. |
| `unicorn/no-unnecessary-parameters` | Disallow parameters that receive the same value at every call. |
| `unicorn/no-unreadable-iife` | Disallow unreadable IIFEs. |
| `unicorn/no-useless-recursion` | Disallow simple recursive function calls that can be replaced with a loop. |
| `unicorn/prefer-native-coercion-functions` | Prefer using `String`, `Number`, `BigInt`, `Boolean`, and `Symbol` directly. |
| `unicorn/prefer-options-parameter` | Prefer an options object over optional positional parameters. |

### EXT-07 · Errors keep their meaning

- **Principle:** FH-05, FH-07, FH-08.
- **Why:** An error should say what went wrong and keep its cause and type.

| Rule | What it asks for |
| --- | --- |
| `unicorn/custom-error-definition` | Enforce correct `Error` subclassing: the class's name ends in `Error`, and its `name` says it. |
| `unicorn/error-message` | Enforce passing a `message` value when creating a built-in error. |
| `unicorn/no-caught-error-message-rewrite` | Disallow rewriting the message of a caught error before rethrowing it. |
| `unicorn/no-instanceof-builtins` | Disallow `instanceof` with built-in objects. |
| `unicorn/no-useless-error-capture-stack-trace` | Disallow unnecessary `Error.captureStackTrace(…)`. |
| `unicorn/prefer-aggregate-error` | Prefer `AggregateError` when throwing collected errors. |
| `unicorn/prefer-optional-catch-binding` | Prefer omitting the `catch` binding parameter. |
| `unicorn/prefer-type-error` | Enforce throwing `TypeError` in type checking conditions. |
| `unicorn/throw-new-error` | Require `new` when creating an error. |

### EXT-08 · Asynchronous code reads top to bottom

- **Principle:** CD-06.
- **Why:** `await` keeps asynchronous steps in reading order. The rest are promise mistakes that look right.

| Rule | What it asks for |
| --- | --- |
| `unicorn/explicit-timer-delay` | Enforce or disallow explicit `delay` argument for `setTimeout()` and `setInterval()`. |
| `unicorn/no-async-iterator-callback` | Disallow asynchronous callbacks in synchronous iterator helpers. |
| `unicorn/no-await-expression-member` | Disallow member access from await expression. |
| `unicorn/no-await-in-promise-methods` | Disallow using `await` in `Promise` method parameters. |
| `unicorn/no-multiple-promise-resolver-calls` | Disallow calling Promise executor resolver functions more than once on the same execution path. |
| `unicorn/no-single-promise-in-promise-methods` | Disallow passing single-element arrays to `Promise` methods. |
| `unicorn/no-thenable` | Disallow `then` property. |
| `unicorn/no-unnecessary-await` | Disallow awaiting non-promise values. |
| `unicorn/no-unsafe-promise-all-settled-values` | Disallow reading `.value` from `Promise.allSettled()` results without a fulfilled status guard. |
| `unicorn/no-useless-promise-resolve-reject` | Disallow returning/yielding `Promise.resolve/reject()` in async functions or promise callbacks. |
| `unicorn/prefer-abort-signal-any` | Prefer `AbortSignal.any()` over manually forwarding abort events between signals. |
| `unicorn/prefer-abort-signal-timeout` | Prefer `AbortSignal.timeout()` over manually aborting an `AbortController` with `setTimeout()`. |
| `unicorn/prefer-await` | Prefer `await` over promise chaining. |
| `unicorn/prefer-promise-static-methods` | Prefer `Promise.resolve()` and `Promise.reject()` over trivial `new Promise()` calls. |
| `unicorn/prefer-promise-with-resolvers` | Prefer `Promise.withResolvers()` when extracting resolver functions from `new Promise()`. |
| `unicorn/prefer-top-level-await` | Prefer top-level await over top-level promises and async function calls. |

### EXT-09 · No dead or needless code

- **Principle:** HRM-01, CD-06, FP-06.
- **Why:** Code that does nothing still has to be read, and suggests that it does something.

| Rule | What it asks for |
| --- | --- |
| `unicorn/logical-assignment-operators` | Require or disallow logical assignment operator shorthand. |
| `unicorn/no-abusive-eslint-disable` | Enforce specifying rules to disable in `eslint-disable` comments. |
| `unicorn/no-console-spaces` | Do not use leading/trailing space between `console.log` parameters. |
| `unicorn/no-duplicate-set-values` | Disallow duplicate values in `Set` constructor array literals. |
| `unicorn/no-empty-file` | Disallow empty files. |
| `unicorn/no-static-only-class` | Disallow classes that only have static members. |
| `unicorn/no-unnecessary-fetch-options` | Disallow unnecessary options in `fetch()` and `new Request()`. |
| `unicorn/no-unnecessary-global-this` | Disallow unnecessary `globalThis` references. |
| `unicorn/no-unnecessary-polyfills` | Enforce the use of built-in methods instead of unnecessary polyfills. |
| `unicorn/no-unnecessary-string-trim` | Disallow `String#trim()` before `String#startsWith()` or `String#endsWith()`. |
| `unicorn/no-unused-builtin-method-return` | Disallow ignoring the return value of selected built-in methods. |
| `unicorn/no-unused-iterator-helper` | Disallow discarding lazy iterator helpers. |
| `unicorn/no-unused-properties` | Disallow unused object properties. |
| `unicorn/no-useless-coercion` | Disallow useless type coercions of values that are already of the target type. |
| `unicorn/no-useless-collection-argument` | Disallow useless values or fallbacks in `Set`, `Map`, `WeakSet`, or `WeakMap`. |
| `unicorn/no-useless-compound-assignment` | Disallow useless compound assignments such as `x += 0`. |
| `unicorn/no-useless-concat` | Disallow useless concatenation of literals. |
| `unicorn/no-useless-delete-check` | Disallow unnecessary existence checks before deletion. |
| `unicorn/no-useless-fallback-in-spread` | Disallow useless fallback when spreading in object literals. |
| `unicorn/no-useless-override` | Disallow useless overrides of class methods. |
| `unicorn/no-useless-re-export` | Disallow redundant re-exports. |
| `unicorn/no-useless-set-construction` | Disallow unnecessary `Set` construction around `Set` methods. |
| `unicorn/no-useless-template-literals` | Disallow useless template literal expressions. |
| `unicorn/no-useless-undefined` | Disallow useless `undefined`. |
| `unicorn/operator-assignment` | Require assignment operator shorthand where possible. |
| `unicorn/prefer-class-fields` | Prefer class field declarations over `this` assignments in constructors. |
| `unicorn/prefer-export-from` | Prefer `export…from` when re-exporting. |
| `unicorn/prefer-identifier-import-export-specifiers` | Prefer identifiers over string literals in import and export specifiers. |
| `unicorn/prefer-object-define-properties` | Prefer `Object.defineProperties()` over multiple `Object.defineProperty()` calls. |
| `unicorn/prefer-object-destructuring-defaults` | Prefer object destructuring defaults over default object literals with spread. |
| `unicorn/prefer-single-object-destructuring` | Prefer a single object destructuring declaration per local const source. |
| `unicorn/prefer-unary-minus` | Prefer the unary minus operator over multiplying or dividing by `-1`. |
| `unicorn/require-module-attributes` | Require non-empty module attributes for imports and exports. |
| `unicorn/require-module-specifiers` | Require non-empty specifier list in import and export statements. |

### EXT-10 · Use the language's own words

- **Principle:** CD-06, FP-02, FP-03.
- **Why:** The built-in that names an operation is clearer than a hand-written version, and has fewer edge cases to get wrong.

| Rule | What it asks for |
| --- | --- |
| `unicorn/class-reference-in-static-methods` | Enforce consistent class references in static methods. |
| `unicorn/consistent-assert` | Enforce consistent assertion style with `node:assert`. |
| `unicorn/consistent-date-clone` | Prefer passing `Date` directly to the constructor when cloning. |
| `unicorn/new-for-builtins` | Enforce correct use of `new` for builtin constructors. |
| `unicorn/no-magic-escape-sequences` | Require names for numeric escape sequences in strings and JSX. |
| `unicorn/no-unreadable-array-destructuring` | Disallow unreadable array destructuring. |
| `unicorn/no-unreadable-object-destructuring` | Disallow unreadable object destructuring. |
| `unicorn/prefer-bigint-literals` | Prefer `BigInt` literals over the constructor. |
| `unicorn/prefer-code-point` | Prefer `String#codePointAt(…)` over `String#charCodeAt(…)` and `String.fromCodePoint(…)` over `String.fromCharCode(…)`. |
| `unicorn/prefer-date-now` | Prefer `Date.now()` to get the number of milliseconds since the Unix Epoch. |
| `unicorn/prefer-escaped-irregular-whitespace` | Prefer escape sequences for irregular whitespace characters. |
| `unicorn/prefer-flat-math-min-max` | Prefer flat `Math.min()` and `Math.max()` calls over nested calls. |
| `unicorn/prefer-global-number-constants` | Prefer global numeric constants over `Number` static properties. |
| `unicorn/prefer-global-this` | Prefer `globalThis` over `window`, `self`, and `global`. |
| `unicorn/prefer-literal-ascii` | Prefer literal printable ASCII characters over escape sequences. |
| `unicorn/prefer-math-abs` | Prefer `Math.abs()` over manual absolute value expressions and symmetric range checks. |
| `unicorn/prefer-math-constants` | Prefer `Math` constants over their approximate numeric values. |
| `unicorn/prefer-math-min-max` | Prefer `Math.min()` and `Math.max()` over ternaries for simple comparisons. |
| `unicorn/prefer-math-trunc` | Prefer `Math.trunc()` for truncating numbers. |
| `unicorn/prefer-modern-math-apis` | Prefer modern `Math` APIs over legacy patterns. |
| `unicorn/prefer-module` | Prefer JavaScript modules (ESM) over CommonJS. |
| `unicorn/prefer-number-coercion` | Prefer `Number()` over `parseFloat()` and base-10 `parseInt()`. |
| `unicorn/prefer-number-properties` | Prefer `Number` static methods over global functions and optionally static properties over global constants. |
| `unicorn/prefer-private-class-fields` | Prefer private class fields over the underscore-prefix convention. |
| `unicorn/prefer-prototype-methods` | Prefer borrowing methods from the prototype instead of the instance. |
| `unicorn/prefer-reflect-apply` | Prefer `Reflect.apply()` over `Function#apply()`. |
| `unicorn/prefer-regexp-exec` | Prefer `RegExp#exec()` over `String#match()` for non-global regular expressions. |
| `unicorn/prefer-regexp-test` | Prefer `RegExp#test()` over `String#match()`, `String#search()`, and `RegExp#exec()`. |
| `unicorn/prefer-response-static-json` | Prefer `Response.json()` over `new Response(JSON.stringify())`. |
| `unicorn/prefer-short-escape-sequences` | Prefer shorter alternatives to Unicode escape sequences. |
| `unicorn/prefer-single-replace` | Enforce combining multiple single-character replacements into a single `String#replaceAll()` with a regular expression. |
| `unicorn/prefer-split-limit` | Prefer `String#split()` with a limit. |
| `unicorn/prefer-string-coercion` | Prefer `String()` for decimal string conversion of numbers. |
| `unicorn/prefer-string-match-all` | Prefer `String#matchAll()` over `RegExp#exec()` loops. |
| `unicorn/prefer-string-pad-start-end` | Prefer `String#padStart()` and `String#padEnd()` over manual string padding. |
| `unicorn/prefer-string-raw` | Prefer using the `String.raw` tag to avoid escaping `\`. |
| `unicorn/prefer-string-repeat` | Prefer `String#repeat()` for repeated whitespace. |
| `unicorn/prefer-string-replace-all` | Prefer `String#replaceAll()` over regex searches with the global flag and `String#split().join()`. |
| `unicorn/prefer-string-slice` | Prefer `String#slice()` over `String#substr()` and `String#substring()`. |
| `unicorn/prefer-string-starts-ends-with` | Prefer `String#startsWith()` & `String#endsWith()` over regexes, `String#indexOf() === 0`, and slice checks. |
| `unicorn/prefer-string-trim-start-end` | Prefer `String#trimStart()` / `String#trimEnd()` over `String#trimLeft()` / `String#trimRight()`. |
| `unicorn/prefer-structured-clone` | Prefer using `structuredClone` to create a deep clone. |
| `unicorn/prefer-unicode-code-point-escapes` | Prefer Unicode code point escapes over legacy escape sequences. |
| `unicorn/prefer-url-can-parse` | Prefer `URL.canParse()` over constructing a `URL` in a try/catch for validation. |
| `unicorn/prefer-url-href` | Prefer `URL#href` over stringifying a `URL`. |
| `unicorn/prefer-url-search-parameters` | Prefer `URLSearchParams` over manually splitting query strings. |
| `unicorn/require-array-join-separator` | Enforce using the separator argument with `Array#join()`. |
| `unicorn/require-number-to-fixed-digits-argument` | Enforce using the digits argument with `Number#toFixed()`. |
| `unicorn/require-spread-parentheses` | Require parentheses around complex spread arguments. |
| `unicorn/text-encoding-identifier-case` | Enforce consistent case for text encoding identifiers. |

### EXT-11 · Code does what it appears to do

- **Principle:** This package's own reason: the reader trusts what the code appears to say.
- **Why:** Each of these reads as correct and does something else: a sort that compares numbers as text, a check that is always true, a replacement that expands `$&`.

| Rule | What it asks for |
| --- | --- |
| `unicorn/no-accessor-recursion` | Disallow recursive access to `this` within getters and setters. |
| `unicorn/no-accidental-bitwise-operator` | Disallow bitwise operators where a logical operator was likely intended. |
| `unicorn/no-boolean-sort-comparator` | Disallow boolean-returning sort comparators. |
| `unicorn/no-chained-comparison` | Disallow chained comparisons such as `a < b < c`. |
| `unicorn/no-collection-bracket-access` | Disallow accessing `Map`, `Set`, `WeakMap`, and `WeakSet` entries with bracket notation. |
| `unicorn/no-computed-property-existence-check` | Disallow dynamic object property existence checks. |
| `unicorn/no-constant-zero-expression` | Disallow arithmetic and bitwise operations that always evaluate to `0`. |
| `unicorn/no-impossible-length-comparison` | Disallow impossible comparisons against `.length` or `.size`. |
| `unicorn/no-incomplete-accessor-override` | Disallow class accessors that hide an inherited getter or setter. |
| `unicorn/no-invalid-argument-count` | Disallow calling functions and constructors with an invalid number of arguments. |
| `unicorn/no-invalid-character-comparison` | Disallow comparing a single character from a string to a multi-character string. |
| `unicorn/no-invalid-fetch-options` | Disallow invalid options in `fetch()` and `new Request()`. |
| `unicorn/no-invalid-intl-options` | Disallow invalid or ignored Intl options. |
| `unicorn/no-invalid-property-descriptor` | Disallow invalid property descriptors. |
| `unicorn/no-invalid-response-options` | Disallow invalid options in `new Response()`, `Response.json()`, and `Response.redirect()`. |
| `unicorn/no-invalid-temporal-arithmetic` | Disallow statically known invalid Temporal arithmetic. |
| `unicorn/no-invalid-url-protocol-comparison` | Disallow invalid protocol strings in comparisons with `URL#protocol`. |
| `unicorn/no-invalid-well-known-symbol-methods` | Disallow invalid implementations of well-known symbol methods. |
| `unicorn/no-mismatched-map-key` | Disallow checking a Map key before accessing a different key. |
| `unicorn/no-misrefactored-assignment` | Disallow misrefactored compound assignments where the target is duplicated in the right-hand side. |
| `unicorn/no-missing-local-resource` | Disallow references to missing local resources. |
| `unicorn/no-nonstandard-builtin-properties` | Disallow non-standard properties on built-in objects. |
| `unicorn/no-object-methods-with-collections` | Disallow `Object` methods with `Map` or `Set`. |
| `unicorn/no-uncalled-method` | Disallow referencing methods without calling them. |
| `unicorn/no-undeclared-class-members` | Require class members to be declared. |
| `unicorn/no-unsafe-buffer-conversion` | Prevent unsafe use of ArrayBuffer view `.buffer`. |
| `unicorn/no-unsafe-json-serialization` | Disallow known values that JSON serialization cannot represent faithfully. |
| `unicorn/no-unsafe-property-key` | Disallow unsafe values as property keys. |
| `unicorn/no-unsafe-sqlite-interpolation` | Disallow interpolation into SQL strings passed to Node’s `node:sqlite` APIs. |
| `unicorn/no-unsafe-string-replacement` | Disallow non-literal replacement values in `String#replace()` and `String#replaceAll()`. |
| `unicorn/no-url-in-search-params` | Disallow passing full URLs to `URLSearchParams`. |
| `unicorn/no-using-resource-escape` | Disallow returning or exporting resources declared with `using`, including through capturing functions. |
| `unicorn/no-xor-as-exponentiation` | Disallow the bitwise XOR operator where exponentiation was likely intended. |
| `unicorn/prefer-https` | Prefer HTTPS over HTTP. |
| `unicorn/prefer-number-is-safe-integer` | Prefer `Number.isSafeInteger()` over integer checks. |
| `unicorn/require-array-sort-compare` | Require a compare function when calling `Array#sort()` or `Array#toSorted()`. |
| `unicorn/require-proxy-trap-boolean-return` | Require boolean-returning Proxy traps to return booleans. |
| `unicorn/require-text-decoder-streaming` | Require streaming decoding of fetch-body chunks with `TextDecoder`. |

### EXT-12 · One way to write it

- **Principle:** FMT-08: a team picks one style, and everyone writes it.
- **Why:** Where two spellings mean the same, a reader looks for a difference that is not there. A barrel file, which only exports what other files export, gives each thing a second place to be imported from.

| Rule | What it asks for |
| --- | --- |
| `unicorn/consistent-conditional-object-spread` | Enforce consistent conditional object spread style. |
| `unicorn/consistent-empty-array-spread` | Prefer consistent types when spreading a ternary in an array literal. |
| `unicorn/consistent-export-decorator-position` | Enforce consistent decorator position on exported classes. |
| `unicorn/consistent-json-file-read` | Enforce consistent JSON file reads before `JSON.parse()`. |
| `unicorn/consistent-template-literal-escape` | Enforce consistent style for escaping `${` in template literals. |
| `unicorn/default-export-style` | Enforce consistent default export declarations. |
| `unicorn/empty-brace-spaces` | Enforce no spaces between braces. |
| `unicorn/escape-case` | Require escape sequences to use uppercase or lowercase values. |
| `unicorn/filename-case` | Enforce a case style for filenames and directory names. |
| `unicorn/import-style` | Enforce specific import styles per module. |
| `unicorn/no-adjacent-block-comments` | Disallow adjacent plain block comments that can be merged. |
| `unicorn/no-barrel-files` | Disallow barrel files. |
| `unicorn/no-leading-empty-lines` | Disallow empty lines at the beginning of a file. |
| `unicorn/no-zero-fractions` | Require consistent decimal numbers without redundant zeros. |
| `unicorn/numeric-separators-style` | Enforce the style of numeric separators by correctly grouping digits. |
| `unicorn/prefer-type-literal-last` | Require type literals to be last in union types. |
| `unicorn/relative-url-style` | Enforce consistent relative URL style. |
| `unicorn/switch-case-braces` | Enforce consistent brace style for `case` clauses. |
| `unicorn/switch-case-break-position` | Enforce consistent `break`/`return`/`continue`/`throw` position in `case` clauses. |

## Settings

- **`unicorn/name-replacements`**: `application` → `app` and `configuration` → `config` are off, because they ask for the abbreviation this rule is against. `i` and `j` are off, because NAM-02 allows a one-letter name in a very short scope, and `name-length-matches-scope` reports the others. `props` and `ref` are off, because they are React's own words (NAM-18).
- **`unicorn/consistent-boolean-name`**: `checkFunctions: "prohibit"`. A function's name says what it does or asks, so `closeRow` that answers whether it closed is not `didCloseRow`. A function named with a question word must still answer a boolean.
- **`unicorn/filename-case`**: `order-list.ts` or `OrderList.tsx`. The second is usual for a file that holds one component or class.
- **`unicorn/no-useless-undefined`**: `checkArguments: false`. In TypeScript, an `undefined` passed to a required parameter cannot be left out.
- **`unicorn/import-style`**: a function of `node:path` may be imported by its name, as well as the whole module. `join` says what it does, and a variable may then be called `path`.

## With type information

This rule is in `recommended-type-checked` only, which is `recommended` with typescript-eslint's project service turned on for TypeScript files. A default parameter replaces `undefined` and not `null`. Without type information the rule cannot see which of the two a value may be, and asks for changes that break the code: of 149 places in atomaut it reported 147, and 9 with type information (measured 2026-12-26). It needs ESLint, since Oxlint gives a JavaScript plugin no type information.

| Rule | What it asks for |
| --- | --- |
| `unicorn/prefer-default-parameters` | Prefer default parameters and destructuring defaults over reassignment and fallback expressions. |

## For newer Node versions

These rules ask for a feature that Node 22 does not have. Each turns on by itself when the project's `package.json` says every Node version it supports has the feature: with `"engines": { "node": ">=24" }`, the rules for 24 are on, and with `>=26` all of them. The oldest version the range allows is what counts, so `^22 || >=24` turns on none.

The config reads the `package.json` nearest to the folder the linter runs in. Without one that gives `engines.node` as a range, none of these rules is on. It does not look at the Node version that runs the linter, because that can differ from the one that runs the code. In a repository with several packages, every package linted in one run gets the same rules.

| Rule | Feature | Node version |
| --- | --- | --- |
| `unicorn/prefer-dispose` | `using` declarations | 24.0.0 |
| `unicorn/prefer-error-is-error` | `Error.isError()` | 24.0.0 |
| `unicorn/prefer-promise-try` | `Promise.try()` | 24.0.0 |
| `unicorn/prefer-regexp-escape` | `RegExp.escape()` | 24.0.0 |
| `unicorn/prefer-get-or-insert-computed` | `Map#getOrInsertComputed()` | 26.0.0 |
| `unicorn/prefer-iterator-concat` | `Iterator.concat()` | 26.0.0 |
| `unicorn/prefer-temporal` | `Temporal` | 26.0.0 |
| `unicorn/prefer-temporal-conversion` | `Temporal` | 26.0.0 |
| `unicorn/prefer-uint8array-base64` | `Uint8Array#toBase64()` | 26.0.0 |
| `unicorn/prefer-uint8array-hex` | `Uint8Array#toHex()` | 26.0.0 |

## Left out

### Contradicts a principle or rule of this package

| Rule | Why |
| --- | --- |
| `unicorn/no-null` | It asks for `undefined` as the one empty value. `null` for "there isn't one" is a clear answer that TypeScript makes the caller check, and `ts-no-null-and-undefined` already keeps a type to one of the two. |
| `unicorn/no-array-callback-reference` | CD-05 names the steps of a pipeline, and `rows.map(toRow)` is the shortest way to do it. The danger this rule guards against is real: `map` also passes the index, which a function with a second parameter would use. TypeScript reports many of those cases, and this rule asks for a wrapper at each of the others too. |
| `unicorn/prefer-ternary` | It leaves a chain of guards alone, but reports `if (test) { return a; } return b;`, which is the early return EXT-02 asks for. Its `only-single-line` option reports that too. |
| `unicorn/expiring-todo-comments` | It gives a TODO comment a date or version to expire at. CMT-10 allows no TODO comments, so there is none to expire. |
| `unicorn/no-keyword-prefix` | It asks for `idNew` in place of `newId`. The plugin leaves it off by default. |
| `unicorn/no-unreadable-new-expression` | It reports `new Date(at).toISOString()`, which reads as it runs, and `new PrimePrinter().run()`, which this package's own documentation shows as correct. The plugin leaves it off by default. |
| `unicorn/consistent-class-member-order` | It orders methods by who may call them, and FMT-04 by who does call them. Its `order` option can put public methods first, but where a private method calls a public one, no order satisfies both rules. `fields-first` (FMT-03) already keeps fields at the top. |

### Already covered by this package

| Rule | Why |
| --- | --- |
| `unicorn/prefer-boolean-return` | `return-boolean-directly` (CD-01). |
| `unicorn/prefer-then-catch` | `promise/prefer-catch` in `typescript-extended` (TS-11). |
| `unicorn/try-complexity` | `error-handling-is-one-thing` and `max-block-statements` (FH-06, FH-07). |
| `unicorn/prefer-short-arrow-method` | A matter of style, and `max-lines-per-function` already keeps methods short. |

### Formatting, or a matter of taste with no gain for the reader

| Rule | Why |
| --- | --- |
| `unicorn/consistent-arrow-return-style` | Enforce a consistent return style for multiline arrow function bodies. |
| `unicorn/consistent-destructuring` | Use destructured variables over properties. |
| `unicorn/consistent-function-style` | Enforce function syntax by role. |
| `unicorn/iteration-fallback-style` | Enforce a consistent style for optional loop sources. |
| `unicorn/no-asterisk-prefix-in-documentation-comments` | JSDoc comments start each line with an asterisk, and editors write it. |
| `unicorn/no-manually-wrapped-comments` | Disallow manually wrapped comments. |
| `unicorn/number-literal-case` | It writes `0xFF`, and Prettier writes `0xff`. |
| `unicorn/single-line-block-comment-style` | Enforce a consistent style for single-line block comments. |
| `unicorn/template-indent` | Prettier indents the same templates, its own way. |

### Needs a feature no released Node version has

| Rule | Why |
| --- | --- |
| `unicorn/prefer-iterator-zip` | `Iterator.zip` is missing from Node 26 too. |

### Needs a project's own settings, or unicorn's author leaves it off because it is often wrong

| Rule | Why |
| --- | --- |
| `unicorn/isolated-functions` | It needs the browser's globals declared, or it reports `document` inside `page.evaluate`. |
| `unicorn/no-optional-chaining-on-undeclared-variable` | It needs every global declared, or it reports the ones that exist. |
| `unicorn/no-incorrect-template-string-interpolation` | Every report read in a real project was a GraphQL query, not a mistake. |
| `unicorn/comment-content` | Enforce better comment content. |
| `unicorn/id-match` | Require identifiers to match a specified regular expression. |
| `unicorn/no-array-front-mutation` | Disallow front-of-array mutation. |
| `unicorn/no-async-promise-finally` | Disallow async functions as `Promise#finally()` callbacks. |
| `unicorn/no-two-element-array-literal-loop` | Disallow `for…of` loops over two-element array literals with a single expression statement. |
| `unicorn/no-unnecessary-default-arguments` | Disallow arguments and JSX props that match their defaults. |
| `unicorn/prefer-json-import` | Prefer JSON imports over reading and parsing JSON files. |
| `unicorn/string-content` | Enforce better string content. |

## For other configs

Each of these rules belongs in the config of its own language or runtime. The ones for Node are in `node-extended` ([`docs/catalog-node.md`](catalog-node.md)), and the ones for the browser are in `browser` ([`docs/catalog-browser.md`](catalog-browser.md)). The ones for CSS, HTML and JSON are placed in [`docs/catalog-files.md`](catalog-files.md): the JSON ones are left out there, with the reason. The ones for Markdown are not turned on by any config.

| Where | Rules |
| --- | --- |
| Node | `unicorn/no-new-buffer`, `unicorn/prefer-import-meta-properties`, `unicorn/prefer-node-protocol` |
| Browser | `unicorn/better-dom-traversing`, `unicorn/dom-node-dataset`, `unicorn/no-blob-to-file`, `unicorn/no-canvas-to-image`, `unicorn/no-document-cookie`, `unicorn/no-incorrect-query-selector`, `unicorn/no-invalid-boolean-attribute-value`, `unicorn/no-invalid-dom-token`, `unicorn/no-invalid-file-input-accept`, `unicorn/no-invalid-remove-event-listener`, `unicorn/no-invalid-style-set-property`, `unicorn/no-late-current-target-access`, `unicorn/no-late-event-control`, `unicorn/no-prevent-default-in-passive-listener`, `unicorn/no-selector-as-dom-name`, `unicorn/no-unsafe-dom-html`, `unicorn/prefer-add-event-listener`, `unicorn/prefer-add-event-listener-options`, `unicorn/prefer-blob-reading-methods`, `unicorn/prefer-classlist-toggle`, `unicorn/prefer-dom-node-append`, `unicorn/prefer-dom-node-remove`, `unicorn/prefer-dom-node-replace-children`, `unicorn/prefer-dom-node-text-content`, `unicorn/prefer-keyboard-event-key`, `unicorn/prefer-location-assign`, `unicorn/prefer-modern-dom-apis`, `unicorn/prefer-observer-apis`, `unicorn/prefer-path2d`, `unicorn/prefer-scoped-selector`, `unicorn/prefer-toggle-attribute`, `unicorn/require-css-escape`, `unicorn/require-passive-events`, `unicorn/require-post-message-target-origin` |
| CSS | `unicorn/no-conflicting-constraints`, `unicorn/no-shorthand-property-overrides`, `unicorn/no-transition-all` |
| HTML | `unicorn/no-ineffective-csp-directives`, `unicorn/no-invalid-integrity`, `unicorn/prefer-named-character-references` |
| JSON | `unicorn/comma-spacing`, `unicorn/indent`, `unicorn/key-name-casing`, `unicorn/no-loss-of-precision` |
| Markdown | `unicorn/no-empty-link-text`, `unicorn/no-javascript-url`, `unicorn/require-frontmatter-fields` |

Four rules for Node and the browser are in neither config:

| Rule | Why |
| --- | --- |
| `unicorn/prefer-dom-node-html-methods` | It asks for `setHTML()` and `getHTML()`, which not every current browser has. |
| `unicorn/prefer-query-selector` | `getElementById()` takes the id as it is. `querySelector()` needs it escaped, which `require-css-escape` then asks for. |
| `unicorn/prefer-event-target` | Node's own streams, servers and processes are `EventEmitter`s, so Node code that follows them is not wrong. |
| `unicorn/prefer-queue-microtask` | `process.nextTick()` runs before microtasks, so changing one for the other changes the order. `node-no-recursive-next-tick` reports the harmful use. |
