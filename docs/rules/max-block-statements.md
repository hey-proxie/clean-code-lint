# clean-code/max-block-statements

Keep the blocks inside `if`, `else`, loops, `try`, `catch` and `finally` to one or two statements.

- **Config:** `recommended`
- **Fix:** none
- **Catalog entries:** FN-05, FH-06
- **Source:** *Clean Code, 2nd Edition*, chapter 7 Clean Functions § Well-Written Prose; *Clean Code, 2nd Edition*, chapter 8 Function Heuristics § Extract Try/Catch Blocks

## Why it matters

A long block has to be read line by line to learn what the branch does; a call with a good name says it at once.

## What it reports

A block with more statements than the threshold, as the body of an `if`, an `else`, a `for`, `for…in`, `for…of`, `while` or `do` loop, or as the `try`, `catch` or `finally` block of a `try` statement. A nested block statement counts as one statement, and its own body is checked separately. An `else if` is checked as its own `if`.

It does not check function bodies (FN-01's `max-lines-per-function` limits those), `switch` cases, or bodies written without braces, which are a single statement.

## Examples

Incorrect:

```ts
if (order.isPaid()) {
  order.ship();
  mailer.sendShippedNotice(order);
  audit.record("shipped", order.id);
}
```

Correct:

```ts
if (order.isPaid()) {
  shipAndNotify(order);
}
```

## Options

| Option | Default | Meaning |
| --- | --- | --- |
| `max` | `2` | The most statements a block may hold. Statements are counted and not lines, so that a formatter's line wrapping does not change the result. |

```js
"clean-code/max-block-statements": ["error", { max: 2 }]
```

## Why there is no autofix

The remedy is extracting the block into a named function, and the name must describe what the block means.
