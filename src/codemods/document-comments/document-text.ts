/** Writes the text of a comment as a doc comment. */

/** A line drawn with characters, such as `// ------`, or a title between two of them. It heads a part of the file, and documents nothing. */
const DRAWN_LINE = /^[\s#*=_~─-]*$|[#*=_~─-]{4,}/;

/**
 * The lines `comment` says, without what makes them a comment.
 * @param comment line comments under each other, or a block comment
 */
export function commentWords(comment: string): string[] {
  const isBlock = comment.startsWith("/*");
  const text = isBlock ? comment.slice(2, -2).replace(/^\*/, "") : comment;
  const lines = text.split(/\r?\n/).map((line) => (line.replace(isBlock ? /^\s*(?:\*(?!\*) ?)?/ : /^\s*\/\/ ?/, "")).trimEnd());
  const first = lines.findIndex(Boolean);
  return lines.slice(Math.max(first, 0), lines.findLastIndex(Boolean) + 1);
}

/**
 * Whether `lines` say something about what follows them.
 * @param lines what a comment says
 */
export function isAbout(lines: readonly string[]): boolean {
  return lines.some(Boolean) && lines.every((line) => line === "" || !DRAWN_LINE.test(line));
}

/**
 * `lines` as a doc comment.
 * @param lines what it says
 * @param indent the white space its lines start with, after the first
 */
export function documentComment(lines: readonly string[], indent: string): string {
  const safe = lines.map((line) => withoutMarks(line));
  if (safe.length === 1) return `/** ${safe[0]} */`;
  return ["/**", ...safe.map((line) => `${indent} * ${line}`.trimEnd()), `${indent} */`].join("\n");
}

/** `line` with nothing that ends the comment, and no name at its start that would be read as a tag, such as `@scope/package`. */
function withoutMarks(line: string): string {
  return line.replaceAll("*/", String.raw`*\/`).replace(/^(\s*)(@[^\s,;:]+)/, "$1`$2`");
}
