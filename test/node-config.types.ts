export interface WithoutPluginN {
  /** How many entries each config has, read through `Object.values`, which also reads `node-extended`. */
  lengths: Record<string, number>;
  /** What linting a file with `recommended`, and with `node-extended`, gave: `ok`, or the error's message. */
  recommendedLint: string;
  extendedLint: string;
}
