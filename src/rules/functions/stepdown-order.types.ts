import type { Scope, SourceCode } from "eslint";

import type { TSESTree } from "../../lib/ast.ts";
import type { Node } from "../../lib/ast.types.ts";

export type Statement = TSESTree.ProgramStatement;

export type ClassMember = TSESTree.ClassElement;

export interface ListGraph {
  edges: Map<number, Set<number>>;
  variables: Map<number, Scope.Variable>;
}

/** A function declaration with the overload signatures above it (`statements[start..index]`), which move as one. */
export interface Unit {
  start: number;
  index: number;
}

/** A list of statements, the node that holds it, and its source. */
export interface Siblings {
  sourceCode: SourceCode;
  statements: readonly Node[];
  container: Node;
}

export interface List extends Siblings {
  graph: ListGraph;
}

/** A call between two methods, by their positions in the class. */
export interface MethodCall {
  caller: number;
  callee: number;
}

/** A method declared above its first caller: its `static:name` key, and its and its caller's indexes among the members. */
export interface MisplacedMethod {
  key: string;
  index: number;
  caller: number;
}

/** The member an expression is in, and the class body that holds it. */
export interface EnclosingMember {
  body: TSESTree.ClassBody;
  member: ClassMember;
}

/** The method an expression names. */
export interface MethodReference {
  name: string;
  isStatic: boolean;
}

/** The position of the unit at `index`. */
export type PositionOf = (index: number) => number;

/** A node that holds a list of statements. */
export type StatementList = TSESTree.Program | TSESTree.BlockStatement | TSESTree.StaticBlock | TSESTree.SwitchCase | TSESTree.TSModuleBlock;

/** A function declared above its first caller: its unit, its name, and the statement that holds the caller. */
export interface MisplacedFunction {
  unit: Unit;
  id: TSESTree.Identifier;
  caller: Node;
}

/** The order the units end in, and which of them moved. */
export interface SettledOrder {
  order: number[];
  moved: Set<number>;
}

/** A movable function placed above its first caller in an order, and that caller. */
export interface Misplacement {
  unit: number;
  caller: number;
}

/** Text to insert, and the offset to insert it at. */
export interface Insertion {
  at: number;
  text: string;
}
