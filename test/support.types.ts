export interface Report {
  file: string;
  rules: string[];
  /** The rules in `rules` reported as warnings rather than errors. */
  warnings: string[];
}

export interface OxlintDiagnostic {
  filename: string;
  /** Missing when a plugin fails. */
  code?: string;
  message: string;
  severity: string;
}

/** What Oxlint writes with `--format json`. */
export interface OxlintOutput {
  diagnostics: OxlintDiagnostic[];
}

/** How `onFixtures` changes its copy of the fixtures before linting it. */
export interface FixtureSetup {
  /** The `eslint.config.js` to write into the copy. */
  eslintConfig?: string;
  /** Changes the copy further, after `eslintConfig` is written. */
  prepare?: (directory: string) => void;
}

/** Lints the fixtures copied to `directory`. */
export type LintRun<T> = (directory: string) => Promise<T> | T;

/** A temporary directory, and how to remove it. */
export interface WorkDirectory {
  dir: string;
  dispose: () => void;
}
