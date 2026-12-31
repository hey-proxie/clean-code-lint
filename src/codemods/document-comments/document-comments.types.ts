/** Comments that belong together: line comments under each other, or one block comment. */
export interface CommentRun {
  readonly start: number;
  readonly end: number;
}
