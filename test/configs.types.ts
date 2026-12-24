/** The rules of an Oxlint config. */
export interface OxlintConfig {
  rules?: Record<string, unknown>;
  overrides?: Array<{ rules: Record<string, unknown> }>;
}

/** What one config sets one rule to. */
export interface RuleSetting {
  name: string;
  rule: string;
  setting: unknown;
}
