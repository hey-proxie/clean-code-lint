import type ts from "typescript";

import type { Node } from "./ast.types.ts";

export interface TypeServices {
  program: ts.Program;
  checker: ts.TypeChecker;
  /** The TypeScript node for an ESTree node of the file being linted. */
  tsNode: (node: Node) => ts.Node;
}

/** What typescript-eslint's parser provides with type information. */
export interface TypedParserServices {
  program: ts.Program;
  esTreeNodeToTSNodeMap: { get: (node: Node) => ts.Node };
}

/** What it provides without. Another parser provides an object of its own, with no `program`. */
export interface UntypedParserServices {
  program: null;
}

/** Source code that may carry the services of the parser that read it. */
export interface WithParserServices {
  parserServices?: TypedParserServices | UntypedParserServices;
}

/** A class or an interface, with the type it declares. */
export interface DeclaredType {
  symbol: ts.Symbol;
  declared: ts.InterfaceType;
}

/** A declaration that may have a body. */
export interface MaybeWithBody {
  body?: unknown;
}

/** A declaration that may have a parameter list. */
export interface MaybeWithParameters {
  parameters?: unknown;
}

/** A declaration that may have a name. */
export interface MaybeNamed {
  name?: ts.Node;
}

/** A declaration that may have modifiers. */
export interface MaybeModified {
  modifiers?: readonly ts.Node[];
}

/** A declaration that may extend or implement others. */
export interface MaybeInheriting {
  heritageClauses?: readonly ts.HeritageClause[];
}
