import type { Rule } from "eslint";

import { asTs, isFunction, type TSESTree } from "../../lib/ast.ts";
import type { Node } from "../../lib/ast.types.ts";
import { defineRule } from "../../lib/define-rule.ts";
import { firstCaller } from "./stepdown-call-graph.ts";
import { listFix } from "./stepdown-fix.ts";
import { listGraph } from "./stepdown-list-graph.ts";
import { checkClass, collectReference } from "./stepdown-methods.ts";
import { movableBlock } from "./stepdown-movable-block.ts";
import type { List, MisplacedFunction, Siblings, StatementList, Unit } from "./stepdown-order.types.ts";
import { declaredName, statementsOf, unitsOf, unwrap } from "./stepdown-statements.ts";

/** Reports to `context` each function declared directly in `container` above its first caller. */
function checkList(context: Rule.RuleContext, container: StatementList): void {
  const siblings: Siblings = { sourceCode: context.sourceCode, statements: statementsOf(container), container };
  const list: List = { ...siblings, graph: listGraph(siblings) };
  const units = unitsOf(siblings.statements);
  const reported = units.flatMap((unit) => misplacedFunction(list, unit) ?? []);
  if (reported.length === 0) return;
  const fix = listFix(list, units);
  const fixOf = (unit: Unit) => (fix && movableBlock(list, unit) ? fix : null);
  for (const misplaced of reported) reportFunctionAboveCaller(context, misplaced, fixOf(misplaced.unit));
}

/** The function `unit` declares with its first caller in `list`, when it is declared above that caller; a function without a name has no callers. */
function misplacedFunction(list: List, unit: Unit): MisplacedFunction | null {
  const declaration = unwrap(list.statements[unit.index]);
  if (declaration.type !== "FunctionDeclaration" || !declaration.id) return null;
  const caller = firstCaller(list.graph.edges, unit.index);
  return caller !== null && caller > unit.index ? { unit, id: declaration.id, caller: list.statements[caller] } : null;
}

/** Reports to `context` the function named `id` as declared above `caller`, with the list's `fix` when this function is one that can move. */
function reportFunctionAboveCaller(context: Rule.RuleContext, { id, caller }: MisplacedFunction, fix: Rule.ReportFixer | null): void {
  context.report({ node: id as never, messageId: "functionAboveCaller", data: { name: id.name, caller: callerName(caller) }, fix });
}

/** The name of the function that `statement` declares, as a declaration or as a function in a variable. */
function callerName(statement: Node): string {
  const declaration = unwrap(statement);
  if (declaration.type === "VariableDeclaration") {
    const declarator = declaration.declarations.find((d) => isFunction(d.init) && d.id.type === "Identifier");
    if (declarator?.id.type === "Identifier") return declarator.id.name;
  }
  return declaredName(statement) ?? "(anonymous)";
}

export default defineRule({
  name: "stepdown-order",
  type: "suggestion",
  description: "Declare a function below the first function that calls it, so the code reads top to bottom (the Stepdown Rule).",
  why: "A reader meets the main idea first and finds each detail just below where it is used, instead of jumping up and down the file.",
  source: { entry: "FMT-04", title: "Clean Code, 2nd Edition", section: "chapter 10 One Thing § 4. Bouncing Around" },
  fixable: "code",
  messages: {
    functionAboveCaller: {
      problem: "Function `{{name}}` is declared above `{{caller}}`, the first function that calls it, so a reader has to scroll up to find it.",
      refactor: "move `{{name}}` to just below `{{caller}}`, so each function is followed by the functions it calls.",
    },
    methodAboveCaller: {
      problem: "Method `{{name}}` is declared above `{{caller}}`, the first member that calls it, so a reader has to scroll up to find it.",
      refactor: "move `{{name}}` to just below `{{caller}}`, so each method is followed by the methods it calls.",
    },
  },
  create(context) {
    const references: TSESTree.MemberExpression[] = [];
    const classes: TSESTree.ClassBody[] = [];
    return {
      "Program, BlockStatement, StaticBlock, SwitchCase, TSModuleBlock": (node: unknown) => checkList(context, asTs<StatementList>(node)),
      ClassBody: (node: unknown) => void classes.push(asTs(node)),
      MemberExpression: (node: unknown) => collectReference(references, asTs<TSESTree.MemberExpression>(node)),
      "Program:exit": () => {
        for (const body of classes) checkClass(context, body, references);
      },
    } as Rule.RuleListener;
  },
});
