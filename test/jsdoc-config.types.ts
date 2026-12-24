export interface WithoutPluginJsdoc {
  /** How many entries each config has, read through `Object.values`, which also reads `jsdoc`. */
  lengths: Record<string, number>;
  /** What linting a file with `recommended`, and with `jsdoc`, gave: `ok`, or the error's message. */
  recommendedLint: string;
  jsdocLint: string;
}
