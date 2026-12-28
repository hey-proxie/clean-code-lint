/** A node that can be written with `declare`. */
export interface Declarable {
  declare?: boolean;
}

/** The name a binding has, and the one it gets. */
export interface Rename {
  from: string;
  to: string;
}
