import type { Rule, SourceCode } from "eslint";

import type { TSESTree } from "../../lib/ast.ts";
import type { Node } from "../../lib/ast.types.ts";

export type MessageId = "memberPrefix" | "hungarian" | "interfacePrefix";

export interface Encoding {
  messageId: MessageId;
  prefix: string;
  suggestion: string;
}

export interface Candidate {
  messageId: MessageId;
  node: Node;
  data: Record<string, string>;
  /** The rename, when every condition but the name being unique among the file's renames holds. */
  rename: ((fixer: Rule.RuleFixer) => Rule.Fix[]) | null;
  newName: string;
}

/** The file being linted, and the `#private` names in it. */
export interface LintedFile {
  sourceCode: SourceCode;
  filename: string;
  privates: TSESTree.PrivateIdentifier[];
}

export type NamedKey = TSESTree.Identifier | TSESTree.PrivateIdentifier;

export type Member = TSESTree.PropertyDefinition | TSESTree.MethodDefinition | TSESTree.AccessorProperty | TSESTree.TSAbstractPropertyDefinition | TSESTree.TSAbstractMethodDefinition | TSESTree.TSAbstractAccessorProperty;

/** Whether the name to change is an interface's. */
export interface RenameTarget {
  forInterface: boolean;
}

/** A node that may have parameters. */
export interface MaybeWithParameters {
  params?: Node[];
}

/** A member that may have a key. */
export interface MaybeKeyed {
  key?: Node;
}
