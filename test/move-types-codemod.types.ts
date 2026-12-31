/** What the codemod did to a small project. */
export interface CodemodRun {
  /** What it printed. */
  stdout: string;
  /** The text of each file after it. */
  files: Record<string, string>;
  typeErrors: string[];
}
