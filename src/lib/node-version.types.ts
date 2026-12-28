/** The `engines` of a `package.json`. */
export interface Engines {
  node?: unknown;
}

/** A `package.json` that says which Node versions the project supports, or one whose author wrote `null` there. */
export type Manifest = { engines?: Engines } | { engines: null };
