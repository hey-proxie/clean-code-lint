import type { Rule, Scope, SourceCode } from "eslint";
import type * as ts from "typescript";

import { asTs, isFunction, type TSESTree } from "../../lib/ast.ts";
import type { FunctionNode, Node } from "../../lib/ast.types.ts";
import { findMethod, returnedValues, thisOwner, unwrapTs } from "../../lib/classes.ts";
import { defineRule } from "../../lib/define-rule.ts";
import type { CommandWriteFinder, ConditionCheck, Options, TypeServices } from "./no-command-query-mix.types.ts";
import { findVariable, outerWrite } from "./outer-writes.ts";

const COMPARISON = new Set(["==", "!=", "===", "!==", "<", ">", "<=", ">=", "instanceof", "in"]);

function typeServices(sourceCode: SourceCode): TypeServices | null {
  const services = sourceCode.parserServices as Partial<TypeServices> | undefined;
  return services?.program && services.esTreeNodeToTSNodeMap && services.tsNodeToESTreeNodeMap ? (services as TypeServices) : null;
}

/**
 * Reports in `context` a condition that calls a function of this file which answers a boolean and also writes outer state.
 * `services`, when present, resolve `obj.method` calls.
 */
function conditionChecker(context: Rule.RuleContext, services: TypeServices | null): ConditionCheck {
  const sourceCode = context.sourceCode;
  const commandWrite = commandWriteFinder(sourceCode);
  return (test) => {
    const call = conditionCall(test);
    const functionNode = call && resolveCallee(sourceCode, services, call);
    const write = functionNode && commandWrite(functionNode);
    if (call && write) reportCommandAsQuery(context, call, write);
  };
}

/** The call the condition `test` makes, through `!`, `?.` and type assertions. */
function conditionCall(test: Node): TSESTree.CallExpression | null {
  let current = unwrapTs(test);
  while (current.type === "UnaryExpression" && current.operator === "!") current = unwrapTs(current.argument);
  if (current.type === "ChainExpression") current = current.expression;
  return current.type === "CallExpression" ? current : null;
}

function resolveCallee(sourceCode: SourceCode, services: TypeServices | null, call: TSESTree.CallExpression): FunctionNode | null {
  const callee = unwrapTs(call.callee);
  if (callee.type === "Identifier") return declaredFunction(findVariable(sourceCode.getScope(call as never), callee.name));
  if (callee.type !== "MemberExpression") return null;
  if (unwrapTs(callee.object).type === "ThisExpression") return thisMethod(callee);
  return services ? typedMethod(services, callee) : null;
}

/** The function `variable` names in this file: a function declaration, or a variable initialised with a function. */
function declaredFunction(variable: Scope.Variable | null): FunctionNode | null {
  const definition = variable?.defs[0];
  if (!definition) return null;
  const node = definition.node as Node;
  if (definition.type === "FunctionName" && isFunction(node)) return node;
  if (definition.type === "Variable" && node.type === "VariableDeclarator" && isFunction(node.init)) return node.init;
  return null;
}

/** `callee`, a `this.method`, resolved to the method of the class or object `this` is. */
function thisMethod(callee: TSESTree.MemberExpression): FunctionNode | null {
  const owner = thisOwner(callee);
  const name = callee.computed || callee.property.type !== "Identifier" ? null : callee.property.name;
  return owner && name ? findMethod(owner, name) : null;
}

/** `callee`, an `obj.method`, resolved through the type of `obj` from `services`, when the method is declared in the file being linted. */
function typedMethod(services: TypeServices, callee: TSESTree.MemberExpression): FunctionNode | null {
  if (callee.computed || callee.property.type !== "Identifier") return null;
  const object = services.esTreeNodeToTSNodeMap.get(callee.object);
  const sourceFile = object.getSourceFile();
  const declarations = propertyDeclarations(services.program.getTypeChecker(), object, callee.property.name);
  const sameFile = declarations.filter((candidate) => candidate.getSourceFile() === sourceFile);
  for (const declaration of sameFile) {
    const functionNode = functionOfDeclaration(services.tsNodeToESTreeNodeMap.get(declaration));
    if (functionNode) return functionNode;
  }
  return null;
}

/** The declarations of property `name` on the apparent type of `object`, as `checker` sees it. */
function propertyDeclarations(checker: ts.TypeChecker, object: ts.Node, name: string): ts.Declaration[] {
  const type = checker.getApparentType(checker.getTypeAtLocation(object));
  return checker.getPropertyOfType(type, name)?.getDeclarations() ?? [];
}

/** The function that `node`, the ESTree node for a declaration, runs: `node` itself, or a method's or property's value. */
function functionOfDeclaration(node: Node | undefined): FunctionNode | null {
  if (!node) return null;
  if (isFunction(node)) return node;
  if (node.type === "MethodDefinition" || node.type === "Property" || node.type === "PropertyDefinition") {
    return isFunction(node.value as Node) ? (node.value as FunctionNode) : null;
  }
  return null;
}

/** The outer write of a function that answers a boolean, or null, judged by the scopes of `sourceCode`; each verdict is worked out once. */
function commandWriteFinder(sourceCode: SourceCode): CommandWriteFinder {
  const verdicts = new WeakMap<FunctionNode, Node | null>();
  return (functionNode) => {
    if (!verdicts.has(functionNode)) verdicts.set(functionNode, returnedValues(functionNode).some(isBooleanAnswer) ? outerWrite(sourceCode, functionNode) : null);
    return verdicts.get(functionNode) ?? null;
  };
}

function isBooleanAnswer(value: TSESTree.Expression | null): boolean {
  if (!value) return false;
  const expression = unwrapTs(value);
  if (expression.type === "Literal") return typeof expression.value === "boolean";
  return expression.type === "BinaryExpression" && COMPARISON.has(expression.operator);
}

function reportCommandAsQuery(context: Rule.RuleContext, call: TSESTree.CallExpression, write: Node): void {
  const sourceCode = context.sourceCode;
  context.report({
    node: call as never,
    messageId: "commandAsQuery",
    data: { callee: sourceCode.getText(call.callee as never), state: sourceCode.getText(write as never) },
  });
}

export default defineRule<[Options]>({
  name: "no-command-query-mix",
  type: "suggestion",
  description: "A function used as a condition either answers something or does something, not both.",
  why: "A condition reads like a question, so nobody expects that asking it also changes something.",
  source: { entry: "FH-04", title: "Clean Code, 2nd Edition", section: "chapter 8 Function Heuristics § Command Query Separation" },
  messages: {
    commandAsQuery: {
      problem: "`{{callee}}()` is tested as a condition, but it also changes state (it writes `{{state}}`), so the reader cannot tell whether this asks a question or gives a command.",
      refactor: "separate the command from the query: test a query (`if (attributeExists(\"username\"))`) and call the command on its own (`setAttribute(\"username\", \"unclebob\")`).",
    },
  },
  schema: [
    {
      type: "object",
      properties: {
        checkMethodCalls: {
          type: "boolean",
          default: false,
          description: "Also resolve `obj.method()` through the type of `obj`. Needs type information; without it, the option does nothing.",
        },
      },
      additionalProperties: false,
    },
  ],
  defaultOptions: [{ checkMethodCalls: false }],
  create(context) {
    const shouldCheckMethodCalls = Boolean((context.options[0] as Options | undefined)?.checkMethodCalls);
    const check = conditionChecker(context, shouldCheckMethodCalls ? typeServices(context.sourceCode) : null);
    return {
      IfStatement: (node) => check(asTs<TSESTree.IfStatement>(node).test),
      WhileStatement: (node) => check(asTs<TSESTree.WhileStatement>(node).test),
      ConditionalExpression: (node) => check(asTs<TSESTree.ConditionalExpression>(node).test),
    };
  },
});
