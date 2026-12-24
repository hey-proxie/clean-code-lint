export type Range = readonly [number, number];

export interface Options {
  allow?: string[];
  checkJsxText?: boolean;
}

/** Checks the text in one range of the file. */
export type RangeCheck = (range: Range) => void;
