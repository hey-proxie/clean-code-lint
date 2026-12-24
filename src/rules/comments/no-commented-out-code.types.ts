import type * as espree from "espree";

export interface SyntaxNode {
  type: string;
  [key: string]: unknown;
}

export type Parsed = { program: SyntaxNode; tokens: espree.EspreeTokens };

/** What espree adds to a program when it is asked for tokens. */
export interface WithTokens {
  tokens: espree.EspreeTokens;
}
