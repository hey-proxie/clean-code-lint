/** What `npm pack --json` says of a package. */
export interface PackResult {
  files: Array<{ path: string }>;
}
