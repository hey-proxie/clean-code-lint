import type { Rule } from "eslint";

import { asTs, type TSESTree } from "../../lib/ast.ts";
import type { FunctionNode } from "../../lib/ast.types.ts";
import { className, classOfBody, isPrivateField, memberFunction, memberName, parameterProperties, parameterPropertyName, thisMemberName } from "../../lib/classes.ts";
import type { ClassMember } from "../../lib/classes.types.ts";
import { defineRule } from "../../lib/define-rule.ts";
import type { Body } from "./no-trivial-accessors.types.ts";

export default defineRule({
  name: "no-trivial-accessors",
  type: "suggestion",
  description: "Do not push private fields out through trivial getters: hide the implementation behind an abstraction.",
  why: "A getter that only hands out a private field gives the structure away, so callers depend on it as if it were public.",
  source: { entry: "OBJ-03", title: "Clean Code, 2nd Edition", section: "chapter 12 Objects and Data Structures § Data Abstraction" },
  messages: {
    trivialAccessors: {
      problem: "Class `{{name}}` exposes every private field ({{fields}}) through a trivial getter and has no other behaviour, so it is a data structure in disguise.",
      refactor: "either make it a plain data structure with public fields, or make it an object whose methods express an abstraction of the data (`percentFuelRemaining()` rather than `getGallonsOfGasoline()`).",
    },
  },
  create(context) {
    return {
      ClassBody(node) {
        checkClassBody(context, asTs<Body>(node));
      },
    };
  },
});

function checkClassBody(context: Rule.RuleContext, body: Body): void {
  const fields = privateFields(body);
  if (fields.length === 0) return;
  const returned = gettersOnly(body);
  if (!returned || fields.some((field) => !returned.has(field))) return;
  const owner = classOfBody(body);
  context.report({
    node: (owner.id ?? owner) as never,
    messageId: "trivialAccessors",
    data: { name: className(owner), fields: fields.map((field) => `\`${field}\``).join(", ") },
  });
}

function privateFields(body: Body): string[] {
  const names = body.body.filter(isPrivateField).map(memberName);
  for (const parameter of parameterProperties(body)) {
    if (parameter.accessibility === "private") names.push(parameterPropertyName(parameter));
  }
  return names.filter((name): name is string => name !== null);
}

/** The fields the instance members in the class `body` return through trivial getters, or null when it has any other method. */
function gettersOnly(body: Body): Set<string> | null {
  const returned = new Set<string>();
  const instanceMembers = body.body.filter(isInstanceMember);
  for (const member of instanceMembers) {
    const field = trivialGetterField(member);
    if (field) returned.add(field);
    else if (isOtherMethod(member)) return null;
  }
  return returned;
}

/** Whether `member` belongs to the class's instances and is not its constructor. */
function isInstanceMember(member: ClassMember): boolean {
  if (member.type === "StaticBlock" || member.type === "TSIndexSignature" || member.static) return false;
  return !(member.type === "MethodDefinition" && member.kind === "constructor");
}

/** Whether `member` is a method, or a function-valued field, that is not a trivial setter: behaviour beyond the data. */
function isOtherMethod(member: ClassMember): boolean {
  const isMethod = member.type === "MethodDefinition" || memberFunction(member) !== null;
  return isMethod && !isTrivialSetter(member);
}

/** Whether `member` is a trivial setter: a `set` accessor, or a one-parameter method, whose body is `this.x = parameter;`. */
function isTrivialSetter(member: ClassMember): boolean {
  if (!isMethodOrAccessor(member, "set")) return false;
  const functionNode = member.value;
  const parameter = functionNode.params[0];
  if (functionNode.type !== "FunctionExpression" || functionNode.params.length !== 1 || parameter.type !== "Identifier") return false;
  const statement = onlyStatement(functionNode);
  if (statement?.type !== "ExpressionStatement" || statement.expression.type !== "AssignmentExpression") return false;
  const assignment = statement.expression;
  return assignment.operator === "=" && thisMemberName(assignment.left) !== null && assignment.right.type === "Identifier" && assignment.right.name === parameter.name;
}

/** Whether `member` is a plain method, or an accessor of the kind `accessor`. */
function isMethodOrAccessor(member: ClassMember, accessor: "get" | "set"): member is TSESTree.MethodDefinition {
  return member.type === "MethodDefinition" && [accessor, "method"].includes(member.kind);
}

/** The only statement of the block body of `functionNode`. */
function onlyStatement(functionNode: FunctionNode): TSESTree.Statement | null {
  return functionNode.body?.type === "BlockStatement" && functionNode.body.body.length === 1 ? functionNode.body.body[0] : null;
}

/** The field `member` returns as a trivial getter: a `get` accessor, or a method with no parameters, whose body is `return this.x;`. */
function trivialGetterField(member: ClassMember): string | null {
  if (!isMethodOrAccessor(member, "get")) return null;
  const functionNode = member.value;
  if (functionNode.type !== "FunctionExpression" || functionNode.params.length > 0) return null;
  const statement = onlyStatement(functionNode);
  return statement?.type === "ReturnStatement" ? thisMemberName(statement.argument) : null;
}
