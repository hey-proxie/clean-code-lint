/** The part of a `package.json` that says which Node versions the project supports. The file can hold anything, so nothing is certain. */
export interface Manifest {
  // eslint-disable-next-line clean-code/ts-no-null-and-undefined -- read from a package.json, whose author may leave `engines` out or write null
  engines?: { node?: unknown } | null;
}
