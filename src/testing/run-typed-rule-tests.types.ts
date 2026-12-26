export interface TypedCase {
  code: string;
  name?: string;
  options?: unknown[];
}

export interface TypedInvalidCase extends TypedCase {
  errors: number | Array<Record<string, unknown> | string>;
  /** The code after the fix. Left out when there is no fix. */
  output?: string;
}

/** The cases of one type-aware rule. */
export interface TypedRuleCases {
  valid: Array<TypedCase | string>;
  invalid: TypedInvalidCase[];
}
