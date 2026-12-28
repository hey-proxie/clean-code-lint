/**
 * Finds the runs of punctuation in a line of a comment that `no-position-markers` calls a banner, and tells them from arrows,
 * diagrams and longer tokens.
 */
import type { Run } from "./no-position-markers.types.ts";

const RUN_CHARACTERS = new Set(["/", "*", "-", "=", "#"]);

/** Box-drawing characters (U+2500 to U+257F): the line is part of a diagram. */
const BOX_DRAWING = /[\u{2500}-\u{257f}]/u;
const DIAGRAM_EDGE = new Set(["+", "|"]);

/** The runs of one punctuation character in `text` at least `length` long that are banners. */
export function runsIn(text: string, length: number): Run[] {
  if (isDiagramLine(text)) return [];
  return characterRuns(text).filter((run) => isBannerRun(text, run, length));
}

/** `text` cut into runs: each run of one of the punctuation characters, and each other character on its own. */
function characterRuns(text: string): Run[] {
  const runs: Run[] = [];
  for (let run = runFrom(text, 0); run.start < text.length; run = runFrom(text, run.end)) runs.push(run);
  return runs;
}

/**
 * The run in `text` that starts at `start`: it ends after the last repeat of a punctuation character, or after any other
 * character.
 */
function runFrom(text: string, start: number): Run {
  let end = start + 1;
  if (RUN_CHARACTERS.has(text[start])) while (text[end] === text[start]) end += 1;
  return { start, end };
}

function isBannerRun(text: string, run: Run, length: number): boolean {
  return RUN_CHARACTERS.has(text[run.start]) && run.end - run.start >= length && !isNotBanner(text, run.start, run.end);
}

/**
 * Whether the run from `start` to `end` of `text` is not a banner: an arrow (`----->`, `<-----`), the edge of a diagram
 * box (`+-----+`, `|=====|`), or part of a longer token such as a URL or base64 (`eyJ2/////ZXJz`), with other characters
 * right on both sides of it.
 */
function isNotBanner(text: string, start: number, end: number): boolean {
  const before = text[start - 1];
  const after = text[end];
  if (isArrowOrBoxEdge(before, after)) return true;
  return before !== undefined && after !== undefined && /\S/.test(before) && /\S/.test(after);
}

function isArrowOrBoxEdge(before: string, after: string): boolean {
  return isArrowHead(before, after) || DIAGRAM_EDGE.has(before) || DIAGRAM_EDGE.has(after);
}

/** Whether the run is the shaft of an arrow: the character `after` it is `>`, or the one `before` it is `<`. */
function isArrowHead(before: string, after: string): boolean {
  return after === ">" || before === "<";
}

/** Whether the line `text` is part of an ASCII or box-drawing diagram: it starts or ends with `+` or `|`, or draws boxes. */
function isDiagramLine(text: string): boolean {
  const trimmed = text.trim();
  return BOX_DRAWING.test(trimmed) || [...DIAGRAM_EDGE].some((edge) => trimmed.startsWith(edge) || trimmed.endsWith(edge));
}
