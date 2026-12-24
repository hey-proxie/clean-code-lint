import type { LANGUAGES, rules } from "./plugin-support.ts";

export type Rule = (typeof rules)[string];

/** A rule of one of the opt-in language configs, with its language. */
export interface LanguageRule {
  language: (typeof LANGUAGES)[number];
  name: string;
  rule: Rule;
}
