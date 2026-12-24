export interface TableRow {
  names: string[];
  config: string;
  fix: string;
}

/** A row of the ai catalog's rule table. */
export interface AiRow {
  name: string;
  entry: string;
  fix: string;
}

/** A row of a language catalog's rule table. */
export interface LanguageRow {
  name: string;
  entry: string;
  config: string;
  ruleClass: string;
  fix: string;
}

/** A rule, and the catalog entry it comes from. */
export interface RuleEntry {
  name: string;
  entry: string;
}

/** The cells of a row that say where a rule is on and whether it fixes. */
export interface ConfiguredRow {
  name: string;
  config: string;
  fix: string;
}

/** The cells of a row that say whether a rule fixes. */
export interface FixRow {
  name: string;
  fix: string;
}
