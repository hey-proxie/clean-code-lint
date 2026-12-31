import type { TextEdit } from "./index.types.ts";

/**
 * `text` with each of `edits` made. They may not overlap, and two at one place keep their order.
 * @param text the text of a file
 * @param edits the changes
 */
export function edited(text: string, edits: readonly TextEdit[]): string {
  let result = text;
  const lastFirst = edits.toSorted((left, right) => left.start - right.start).toReversed();
  for (const edit of lastFirst) result = result.slice(0, edit.start) + edit.text + result.slice(edit.end);
  return result;
}

/**
 * `text`, ended by each of `declarations` with an empty line before it.
 * @param text the text of a file
 * @param declarations the types to put at its end
 */
export function withDeclarations(text: string, declarations: readonly string[]): string {
  return [text.trimEnd(), ...declarations.map((declaration) => declaration.trim())].join("\n\n") + "\n";
}
