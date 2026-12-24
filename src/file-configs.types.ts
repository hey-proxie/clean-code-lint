/** A kind of file that is not JavaScript: the config for it, the package that reads it, and the config's rules. */
export type FileKind = { name: string; packageName: string; rules: readonly string[] };
