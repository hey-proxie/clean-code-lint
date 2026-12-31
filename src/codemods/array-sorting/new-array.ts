import ts from "typescript";

/** The methods that give an array nobody else has. */
const METHODS: ReadonlySet<string> = new Set(["concat", "filter", "flat", "flatMap", "map", "slice", "split", "splice", "toArray", "toReversed", "toSorted", "toSpliced", "with"]);

/** The functions of `Object` and `Array` that do. */
const FUNCTIONS: ReadonlySet<string> = new Set(["Object.keys", "Object.values", "Object.entries", "Array.from", "Array.of"]);

/**
 * Whether `value` makes an array that nothing else can see, so that sorting a copy of it gives the same as sorting it.
 * @param value what `sort` is called on
 */
export function isNewArray(value: ts.Expression): boolean {
  let made = value;
  while (ts.isParenthesizedExpression(made) || ts.isNonNullExpression(made) || ts.isAsExpression(made)) made = made.expression;
  if (ts.isArrayLiteralExpression(made)) return true;
  if (!ts.isCallExpression(made) || !ts.isPropertyAccessExpression(made.expression)) return false;
  const { expression, name } = made.expression;
  return METHODS.has(name.text) || (ts.isIdentifier(expression) && FUNCTIONS.has(`${expression.text}.${name.text}`));
}
