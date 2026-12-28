import type { Rule } from "eslint";

import { asTs, type TSESTree } from "../../lib/ast.ts";
import { defineRule } from "../../lib/define-rule.ts";

/** Reports through `context` a class whose `body` has two or more constructor signatures, at the second one. */
function reportOverloads(context: Rule.RuleContext, body: TSESTree.ClassBody): void {
  const signatures = body.body.filter(isConstructorSignature);
  if (signatures.length < 2) return;
  const owner = body.parent as TSESTree.ClassDeclaration | TSESTree.ClassExpression;
  context.report({
    node: signatures[1] as never,
    messageId: "overloaded",
    data: { name: owner.id?.name ?? "(anonymous)", count: String(signatures.length) },
  });
}

function isConstructorSignature(member: TSESTree.ClassElement): boolean {
  return (member.type === "TSAbstractMethodDefinition" || member.type === "MethodDefinition") && member.kind === "constructor" && member.value.type === "TSEmptyBodyFunctionExpression";
}

export default defineRule({
  name: "no-overloaded-constructors",
  type: "suggestion",
  description: "Use named static factory methods instead of overloaded constructors.",
  why: "Every overload is called with the same `new`, so only the arguments hint at which one runs; a named factory says it.",
  source: { entry: "NAM-13", title: "Clean Code, 2nd Edition", section: "chapter 4 Meaningful Names § Method Names" },
  messages: {
    overloaded: {
      problem: "Class `{{name}}` has {{count}} constructor overloads.",
      refactor: "replace each overload with a static factory method whose name describes its arguments (`Complex.fromRealNumber(23.0)`), and keep one constructor.",
    },
  },
  create(context) {
    return {
      ClassBody(node) {
        reportOverloads(context, asTs<TSESTree.ClassBody>(node));
      },
    };
  },
});
