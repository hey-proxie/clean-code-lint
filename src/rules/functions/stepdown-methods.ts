/** The methods of a class for `stepdown-order`: which member calls which method, and the report of a method above its first caller. */
import type { Rule } from "eslint";

import type { TSESTree } from "../../lib/ast.ts";
import type { Node } from "../../lib/ast.types.ts";
import { addEdge, firstCaller } from "./stepdown-call-graph.ts";
import type { ClassMember, EnclosingMember, MethodCall, MethodReference, MisplacedMethod } from "./stepdown-order.types.ts";

/** Reports to `context` each method of the class `body` declared above its first caller, found through the class's `references`. */
export function checkClass(context: Rule.RuleContext, body: TSESTree.ClassBody, references: TSESTree.MemberExpression[]): void {
  const methods = methodIndexes(body.body);
  const edges = methodCalls(body, references, methods);
  for (const [key, index] of methods) {
    const caller = firstCaller(edges, index);
    if (caller !== null && caller > index) reportMethodAboveCaller(context, body.body, { key, index, caller });
  }
}

/** The method implementations among a class's `members`, keyed by `static:name`, with their index among them. */
function methodIndexes(members: ClassMember[]): Map<string, number> {
  const methods = new Map<string, number>();
  for (const [index, member] of members.entries()) {
    const name = memberName(member);
    if (name && isMethodImplementation(member)) methods.set(`${member.static}:${name}`, index);
  }
  return methods;
}

/** Which members of `body` call which of its `methods`, through the `this.x` and `ClassName.x` `references` inside them, as member indexes. */
function methodCalls(body: TSESTree.ClassBody, references: TSESTree.MemberExpression[], methods: Map<string, number>): Map<number, Set<number>> {
  const edges = new Map<number, Set<number>>();
  for (const expression of references) {
    const call = methodCall(body, expression, methods);
    if (call) addEdge(edges, call.caller, call.callee);
  }
  return edges;
}

/** The member of `body` that `expression` is in and the method of `methods` it names, as indexes among the class's members. */
function methodCall(body: TSESTree.ClassBody, expression: TSESTree.MemberExpression, methods: Map<string, number>): MethodCall | null {
  const found = enclosingMember(expression);
  const reference = found?.body === body ? methodReference(expression, found.member) : null;
  const callee = reference ? methods.get(`${reference.isStatic}:${reference.name}`) : undefined;
  return found && callee !== undefined ? { caller: body.body.indexOf(found.member), callee } : null;
}

/** Reports to `context` the method at `index` of `members`, known by `key`, as declared above the member at `caller`. */
function reportMethodAboveCaller(context: Rule.RuleContext, members: ClassMember[], { key, index, caller }: MisplacedMethod): void {
  context.report({
    node: (members[index] as TSESTree.MethodDefinition).key as never,
    messageId: "methodAboveCaller",
    data: { name: key.slice(key.indexOf(":") + 1), caller: memberName(members[caller]) ?? "constructor" },
  });
}

/** Whether `member` is a method with a body: not a getter, a setter, a constructor or an overload signature. */
function isMethodImplementation(member: ClassMember): member is TSESTree.MethodDefinition {
  return member.type === "MethodDefinition" && member.kind === "method" && member.value.type === "FunctionExpression";
}

/** The class member that `expression` is in, when `this` there (or the class's name) means this class. */
function enclosingMember(expression: TSESTree.MemberExpression): EnclosingMember | null {
  const viaName = expression.object.type === "Identifier" ? expression.object.name : null;
  for (const [current, parent] of withParents(expression)) {
    if (isBodyOfClass(parent, viaName)) return { body: parent, member: current as ClassMember };
    if (viaName === null && rebindsThis(current, parent)) return null;
  }
  return null;
}

/** Each node from `node` up to the root, paired with its parent. */
function* withParents(node: Node): Generator<[Node, Node]> {
  let current = node;
  while (current.parent) {
    yield [current, current.parent];
    current = current.parent;
  }
}

/** Whether `node` is the body of the class that `this` means, or, through its name, `viaName` does. */
function isBodyOfClass(node: Node, viaName: string | null): node is TSESTree.ClassBody {
  if (node.type !== "ClassBody") return false;
  const owner = node.parent as TSESTree.ClassDeclaration | TSESTree.ClassExpression;
  return viaName === null || owner.id?.name === viaName;
}

/** Whether `node` is a `function` that its `parent` does not make a method, so `this` inside it is not the class's instance. */
function rebindsThis(node: Node, parent: Node): boolean {
  const isPlainFunction = node.type === "FunctionExpression" || node.type === "FunctionDeclaration";
  return isPlainFunction && parent.type !== "MethodDefinition" && parent.type !== "TSAbstractMethodDefinition";
}

/** The method that `expression`, a `this.x`, `this.#x` or `ClassName.x` inside `member`, names: its name and whether it is static. */
function methodReference(expression: TSESTree.MemberExpression, member: ClassMember): MethodReference | null {
  if (expression.computed) return null;
  const name = expression.property.type === "PrivateIdentifier" ? `#${expression.property.name}` : (expression.property.type === "Identifier" ? expression.property.name : null);
  if (!name) return null;
  if (expression.object.type === "ThisExpression") return { name, isStatic: member.type === "StaticBlock" || member.static };
  return { name, isStatic: true };
}

/** The name `member` is called by, with its `#` when it is private, or `null` when it has none that can be read. */
function memberName(member: ClassMember): string | null {
  if (member.type === "StaticBlock") return "static {}";
  if (member.type === "TSIndexSignature" || member.computed) return null;
  if (member.key.type === "Identifier") return member.key.name;
  if (member.key.type === "PrivateIdentifier") return `#${member.key.name}`;
  return null;
}

/** Keeps `expression` in `references` when it is a `this.x` or `Name.x`, which may name a method of a class around it. */
export function collectReference(references: TSESTree.MemberExpression[], expression: TSESTree.MemberExpression): void {
  if (expression.object.type === "ThisExpression" || expression.object.type === "Identifier") references.push(expression);
}
