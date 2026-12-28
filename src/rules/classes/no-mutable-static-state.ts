import type { Rule } from "eslint";

import { asTs, type TSESTree } from "../../lib/ast.ts";
import type { Node } from "../../lib/ast.types.ts";
import { className, classOfBody, keyName, memberFunction, memberName, thisOwner, unwrapTs } from "../../lib/classes.ts";
import type { ClassMember, ClassNode } from "../../lib/classes.types.ts";
import { defineRule } from "../../lib/define-rule.ts";
import { walkIntoFunctions } from "../../lib/walks/node-walk.ts";
import type { Body, StaticWrite } from "./no-mutable-static-state.types.ts";

/** Reports, through `context`, each static field in the class `body` at the first method that assigns it. */
function reportStaticWrites(context: Rule.RuleContext, body: Body): void {
  const owner = classOfBody(body);
  const fields = staticFields(body);
  if (fields.size === 0) return;
  const firstWrites = firstWritePerField(staticWrites(body, ownName(owner)), fields);
  for (const { field, method } of firstWrites) {
    context.report({ node: fields.get(field) as never, messageId: "mutableStatic", data: { field, className: className(owner), method } });
  }
}

/** Each write a method in the class `body` makes to one of its static members, in member order; the class is known by `name`. */
function staticWrites(body: Body, name: string | null): StaticWrite[] {
  return body.body.flatMap((member) => memberStaticWrites(member, body, name));
}

/** The writes `member`, when it is a method, makes to the static members of the class `body`, known by `name`. */
function memberStaticWrites(member: ClassMember, body: Body, name: string | null): StaticWrite[] {
  const functionNode = memberFunction(member);
  if (!functionNode) return [];
  const method = memberName(member) ?? "(computed)";
  const fields = writeTargets(functionNode).map((target) => staticTarget(target, body, name));
  return fields.filter((field): field is string => Boolean(field)).map((field) => ({ field, method }));
}

/**
 * The static field of the class `body`, known by `name`, that the write `target` names: `Class.x`, `Class.#x`, or `this.x`
 * where `this` is the class (a static member).
 */
function staticTarget(target: Node, body: Body, name: string | null): string | null {
  const expression = unwrapTs(target);
  if (expression.type !== "MemberExpression") return null;
  const object = unwrapTs(expression.object);
  const member = keyName(expression.property, { computed: expression.computed });
  if (object.type === "Identifier" && object.name === name) return member;
  if (object.type !== "ThisExpression") return null;
  const owner = thisOwner(object);
  return owner?.body === body && owner.isStatic ? member : null;
}

/** The node each write in `root` assigns to: assignments, `++`/`--`, and `delete`. */
function writeTargets(root: Node): Node[] {
  const targets: Node[] = [];
  walkIntoFunctions(
    root,
    (node) => {
      if (node.type === "AssignmentExpression" || node.type === "UpdateExpression") targets.push(node.type === "AssignmentExpression" ? node.left : node.argument);
      else if (node.type === "UnaryExpression" && node.operator === "delete") targets.push(node.argument);
    },
  );
  return targets;
}

/** The static data fields of the class `body`, by name. */
function staticFields(body: Body): Map<string, TSESTree.PropertyDefinition> {
  const fields = new Map<string, TSESTree.PropertyDefinition>();
  const dataFields = body.body.filter(isStaticDataField);
  for (const member of dataFields) {
    const name = memberName(member);
    if (name) fields.set(name, member);
  }
  return fields;
}

function isStaticDataField(member: ClassMember): member is TSESTree.PropertyDefinition {
  return member.type === "PropertyDefinition" && member.static && !memberFunction(member);
}

/** The own name of the class `owner`, which its methods use to reach its static members: its id, or the variable it is assigned to. */
function ownName(owner: ClassNode): string | null {
  if (owner.id) return owner.id.name;
  const parent = owner.parent;
  return parent?.type === "VariableDeclarator" && parent.id.type === "Identifier" ? parent.id.name : null;
}

/** The first of `writes` to each static field declared in `fields`. */
function firstWritePerField(writes: StaticWrite[], fields: Map<string, TSESTree.PropertyDefinition>): StaticWrite[] {
  const seen = new Set<string>();
  return writes.filter(({ field }) => {
    if (!fields.has(field) || seen.has(field)) return false;
    seen.add(field);
    return true;
  });
}

export default defineRule({
  name: "no-mutable-static-state",
  type: "problem",
  description: "Methods share state through instance fields, not through static fields they assign.",
  why: "A static field is shared by every caller, so two uses at once, or two tests in a row, overwrite each other's values.",
  source: { entry: "ONE-05", title: "Clean Code, 2nd Edition", section: "chapter 10 One Thing § Extraction and Classes" },
  messages: {
    mutableStatic: {
      problem: "Static field `{{field}}` of class `{{className}}` is assigned in the method `{{method}}()`, so every caller shares and changes one copy of it.",
      refactor: "make the field and the methods that share it instance members, and create an instance for each use (`new {{className}}().run()`).",
    },
  },
  create(context) {
    return {
      ClassBody(node) {
        reportStaticWrites(context, asTs<Body>(node));
      },
    };
  },
});
