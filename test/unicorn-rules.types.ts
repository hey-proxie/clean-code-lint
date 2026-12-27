/** One rule in the list Oxlint writes with `--rules --format json`. */
export interface OxlintRule {
  scope: string;
  value: string;
  /** Whether Oxlint turns the rule on when nothing configures it. */
  default: boolean;
}
