import type { Rule, Scope, SourceCode } from "eslint";
import { defineRule } from "../../lib/define-rule.ts";
import { asTs, type TSESTree } from "../../lib/ast.ts";
import { isDirectEval, isExported, nameVariable, resolveAt } from "../../lib/functions.ts";
import { delegatorRemoval } from "./delegator-removal.ts";
import type { Node } from "../../lib/ast.types.ts";
import type { CalledByName, DelegatedCall, FoundDelegator, Parameter } from "./no-pure-delegator.types.ts";

/**
 * The pure delegators of a file. They are reported at the end, once the whole file is known: a direct `eval` anywhere can
 * call a delegator by name, so then none of them is fixed.
 */
class DelegatorScan {
  private readonly context: Rule.RuleContext;
  private readonly found: FoundDelegator[] = [];
  private hasDirectEval = false;

  constructor(context: Rule.RuleContext) {
    this.context = context;
  }

  noteCall(call: TSESTree.CallExpression): void {
    if (isDirectEval(call)) this.hasDirectEval = true;
  }

  noteFunction(functionNode: TSESTree.FunctionDeclaration): void {
    const delegator = findDelegator(this.context.sourceCode, functionNode);
    if (delegator) this.found.push(delegator);
  }

  reportAll(): void {
    for (const { delegation, self } of this.found) {
      const fix = this.hasDirectEval ? null : delegatorRemoval(this.context.sourceCode, delegation, self);
      this.context.report({
        node: delegation.fn.id as never,
        messageId: "pureDelegator",
        data: { name: self.name, target: delegation.target.name },
        ...(fix ? { fix } : {}),
      });
    }
  }
}

/**
 * `functionNode` as a pure delegator, its names resolved in `sourceCode`: not exported, its body one call by name that passes its own
 * parameters to another function of this file.
 */
function findDelegator(sourceCode: SourceCode, functionNode: TSESTree.FunctionDeclaration): FoundDelegator | null {
  if (!functionNode.id || isExported(sourceCode, functionNode)) return null;
  const delegated = delegatedCall(functionNode);
  if (!delegated || !callsByName(delegated.call) || !passesOwnParameters(functionNode.params, delegated.call)) return null;
  const self = nameVariable(sourceCode, functionNode);
  const target = resolveAt(sourceCode, delegated.call, delegated.call.callee.name);
  if (!self || !isOtherDeclaredFunction(target, self)) return null;
  return { delegation: { fn: functionNode, ...delegated, target }, self };
}

/** Whether `call` is a plain, non-optional call of a name: `g(…)`, not `g?.(…)` or `o.g(…)`. */
function callsByName(call: TSESTree.CallExpression): call is TSESTree.CallExpression & CalledByName {
  return !call.optional && call.callee.type === "Identifier";
}

/** Whether `target` is a function declared in this file, other than the delegator `self`. */
function isOtherDeclaredFunction(target: Scope.Variable | null, self: Scope.Variable): target is Scope.Variable {
  return target !== null && target !== self && declaredFunction(target) !== null;
}

/** The call the body of the delegator `functionNode` consists of, `return g(…)` or `g(…);`, and whether it returns the result. */
function delegatedCall(functionNode: TSESTree.FunctionDeclaration): DelegatedCall | null {
  if (functionNode.body.body.length !== 1) return null;
  const statement = functionNode.body.body[0];
  if (statement.type === "ReturnStatement" && statement.argument?.type === "CallExpression") return { call: statement.argument, returns: true };
  if (statement.type === "ExpressionStatement" && statement.expression.type === "CallExpression") return { call: statement.expression, returns: false };
  return null;
}

/** Whether `call` passes the function's own `parameters`, unchanged and in order, and nothing else. */
function passesOwnParameters(parameters: Parameter[], call: TSESTree.CallExpression): boolean {
  if (parameters.length !== call.arguments.length) return false;
  return parameters.every((parameter, index) => {
    const name = parameterName(parameter);
    if (!name || name === "this") return false;
    const argument = call.arguments[index];
    if (parameter.type === "RestElement") return argument.type === "SpreadElement" && argument.argument.type === "Identifier" && argument.argument.name === name;
    return argument.type === "Identifier" && argument.name === name;
  });
}

/** The name `parameter` binds when it is a single name: `a`, `a: T`, `a = 1` or `...a`. */
function parameterName(parameter: Parameter): string | null {
  if (parameter.type === "Identifier") return parameter.name;
  if (parameter.type === "AssignmentPattern" && parameter.left.type === "Identifier") return parameter.left.name;
  if (parameter.type === "RestElement" && parameter.argument.type === "Identifier") return parameter.argument.name;
  return null;
}

/** The function declaration `variable` names, when it is a function declared in this file. */
function declaredFunction(variable: Scope.Variable | null): Node | null {
  if (variable?.defs.length !== 1) return null;
  const [definition] = variable.defs;
  if (definition.type === "FunctionName") return definition.node as Node;
  if (definition.type !== "Variable") return null;
  const declarator = definition.node as TSESTree.VariableDeclarator;
  return isConstFunction(declarator) ? declarator : null;
}

/** Whether `declarator` is a `const` bound to a function expression or an arrow function. */
function isConstFunction(declarator: TSESTree.VariableDeclarator): boolean {
  const init = declarator.init;
  return declarator.parent?.kind === "const" && (init?.type === "FunctionExpression" || init?.type === "ArrowFunctionExpression");
}

export default defineRule({
  name: "no-pure-delegator",
  type: "suggestion",
  description: "Don't extract the whole body of a function into another one, leaving a function that only passes its parameters on.",
  why: "The new function adds a name and a jump but no meaning: a reader opens it and finds only another call.",
  source: { entry: "ONE-02", title: "Clean Code, 2nd Edition", section: "chapter 10 One Thing § Extract Method Refactoring" },
  fixable: "code",
  messages: {
    pureDelegator: {
      problem: "Function `{{name}}` only passes its parameters, unchanged, to `{{target}}`.",
      refactor: "call the function it delegates to directly and remove the delegator, or extract only part of the body so that the extraction is meaningful.",
    },
  },
  create(context) {
    const scan = new DelegatorScan(context);
    return {
      CallExpression: (node) => scan.noteCall(node as TSESTree.CallExpression),
      "Program:exit": () => scan.reportAll(),
      FunctionDeclaration: (node) => scan.noteFunction(asTs<TSESTree.FunctionDeclaration>(node)),
    };
  },
});
