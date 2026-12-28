import type { Rule } from "eslint";
import type ts from "typescript";

import { asTs, functionName } from "../../lib/ast.ts";
import type { FunctionNode, Node } from "../../lib/ast.types.ts";
import { defineRule } from "../../lib/define-rule.ts";
import { isTopType, typeServices } from "../../lib/type-services.ts";
import type { TypeServices } from "../../lib/type-services.types.ts";

/** The predicate prefixes of NAM-12, followed by the start of the next camel-case word: `isEmpty`, `hasItems`, `canRetry`, `shouldStop`. */
const PREDICATE_NAME = /^(is|has|can|should)[A-Z]/;

export default defineRule({
  name: "predicate-returns-boolean",
  type: "suggestion",
  description: "A function named as a question (`is`, `has`, `can`, `should`) returns a boolean.",
  why: "A name like `isReady` promises yes or no; any other value makes callers guess what counts as true.",
  source: { entry: "NAM-12", title: "Clean Code, 2nd Edition", section: "chapter 4 Meaningful Names § Method Names; Appendix, The Clean Code Debate" },
  requiresTypeChecking: true,
  messages: {
    notBoolean: {
      problem: "`{{name}}` is named as a predicate, but it returns `{{type}}`, not a boolean.",
      refactor: "name the function for the value it returns (`findUser`, `countItems`), or make it answer the question with `true` or `false`; a reader who trusts the predicate's name will not read its body.",
    },
  },
  create(context) {
    const services = typeServices(context);
    if (!services) return {};
    const check = (node: unknown): void => checkFunction(context, services, asTs<FunctionNode>(node));
    return { FunctionDeclaration: check, FunctionExpression: check, ArrowFunctionExpression: check };
  },
});

function checkFunction(context: Rule.RuleContext, services: TypeServices, functionNode: FunctionNode): void {
  const name = functionName(functionNode);
  if (!name || !PREDICATE_NAME.test(name) || isNamedElsewhere(services, functionNode, name)) return;
  const returnType = returnTypeOf(services, functionNode);
  if (!returnType || isBooleanResult(services.checker, returnType)) return;
  context.report({
    node: nameNode(functionNode) as never,
    messageId: "notBoolean",
    data: { name, type: services.checker.typeToString(returnType) },
  });
}

function returnTypeOf(services: TypeServices, functionNode: FunctionNode): ts.Type | null {
  const signature = services.checker.getSignatureFromDeclaration(services.tsNode(functionNode) as ts.SignatureDeclaration);
  return signature ? services.checker.getReturnTypeOfSignature(signature) : null;
}

/** Whether `name`, the name of `node`, was chosen for something other than what this function returns, as its types are read through `services`. */
function isNamedElsewhere(services: TypeServices, node: FunctionNode, name: string): boolean {
  return isSetter(node) || isNamedByContract(services, node, name);
}

/** Whether `node` is a setter: a setter's name is the property's, not a question the function answers. */
function isSetter(node: FunctionNode): boolean {
  const parent = node.parent;
  return (parent?.type === "MethodDefinition" || parent?.type === "Property") && parent.kind === "set";
}

/**
 * Whether `node` is a member of an object whose type, read through `services`, already declares a member called `name`. The type chose the name, so the
 * object cannot give it another.
 */
function isNamedByContract(services: TypeServices, node: FunctionNode, name: string): boolean {
  const property = node.parent;
  if (property?.type !== "Property" || property.parent.type !== "ObjectExpression") return false;
  const contract = services.checker.getContextualType(services.tsNode(property.parent) as ts.Expression);
  return contract?.getProperty(name) !== undefined;
}

/**
 * Whether `returnType` is `boolean`, `true`, `false`, a type predicate, or a promise of one of them, as `checker` sees it.
 * `any` is left alone: it says nothing.
 */
function isBooleanResult(checker: ts.TypeChecker, returnType: ts.Type): boolean {
  const awaited = checker.getAwaitedType(returnType) ?? returnType;
  if (isTopType(checker, awaited)) return true;
  return checker.isTypeAssignableTo(awaited, checker.getBooleanType());
}

/** Where to report: the name of `node`, wherever it is written. */
function nameNode(node: FunctionNode): Node {
  if (node.id) return node.id;
  const parent = node.parent;
  if (parent?.type === "VariableDeclarator") return parent.id;
  if (parent?.type === "MethodDefinition" || parent?.type === "Property" || parent?.type === "PropertyDefinition") return parent.key;
  return node;
}
