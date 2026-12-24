export type Errors = number | Array<string | RegExp | Record<string, unknown>>;

export interface CaseBase {
  code: string;
  name?: string;
  /** Defaults to `file.ts`. Use `file.tsx`, `file.js` or `file.jsx` for other languages, and a `*.test.ts` name for test-file rules. */
  filename?: string;
  options?: unknown[];
  sourceType?: "module" | "script" | "commonjs";
  /** Run under ESLint only. The reason is required, so a gap between the linters is never silent. */
  eslintOnlyBecause?: string;
}

export type ValidCase = CaseBase | string;

export interface InvalidCase extends CaseBase {
  errors: Errors;
  /** The fixed code, or `null` when the rule reports without a fix. */
  output: string | null;
  /** For a partial fix: the reports the rule still makes on `output`. When left out, `output` must report nothing. */
  outputErrors?: Errors;
  /**
   * An expression evaluated after the code and after the output, each in a fresh context; both must give the same
   * JSON value (or throw the same message). The code may not import anything. `export` keywords are dropped first.
   */
  behaviour?: string | string[];
}

export interface RuleCases {
  valid: ValidCase[];
  invalid: InvalidCase[];
}

/** RuleTester's `itOnly`, which its own types leave out. */
export interface WithItOnly {
  itOnly: unknown;
}

/** The cases of a rule, each written as an object. */
export interface CaseLists {
  valid: CaseBase[];
  invalid: InvalidCase[];
}

/** Writes a case in the form one linter's RuleTester takes. */
export type CaseMaker = (testCase: CaseBase) => Record<string, unknown>;

/** A case whose fix has an output. */
export interface WithOutput {
  output: string;
}
