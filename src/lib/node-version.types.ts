/** The part of a `package.json` that says which Node versions the project supports. The file can hold anything, so nothing is certain. */
export interface Manifest {
  engines?: { node?: unknown } | null;
}
