import type { Rule } from "eslint";

import { asTs, type TSESTree } from "../../lib/ast.ts";
import { defineTypescriptRule } from "../../lib/define-rule.ts";

/** The parts of `union`, with the parts of a union inside it. */
function partsOf(union: TSESTree.TSUnionType): TSESTree.TypeNode[] {
  return union.types.flatMap((part) => (part.type === "TSUnionType" ? partsOf(part) : [part]));
}

const hasNull = (parts: readonly TSESTree.TypeNode[]): boolean => parts.some(({ type }) => type === "TSNullKeyword");
const hasUndefined = (parts: readonly TSESTree.TypeNode[]): boolean => parts.some(({ type }) => type === "TSUndefinedKeyword");

/**
 * Whether `union` is the whole type of a parameter, a field or a property marked `?`, which adds `undefined` to it. The `?` of a method, `read?(): string | null`, says
 * that the method may be missing and adds nothing to what it answers.
 */
function isTypeOfOptional(union: TSESTree.TSUnionType): boolean {
  const annotation = union.parent;
  if (annotation.type !== "TSTypeAnnotation") return false;
  const owner = annotation.parent;
  if (owner.type === "TSMethodSignature") return false;
  return "optional" in owner && owner.optional === true;
}

export default defineTypescriptRule({
  name: "ts-no-null-and-undefined",
  type: "suggestion",
  description: "Let a type say \"nothing\" in one way: with `null` or with `undefined`, not with both.",
  why: "With both, every reader has to check for two empty values and guess whether they mean different things.",
  source: { entry: "TS-18", title: "Defect measured in atomaut", section: "types that allow both null and undefined" },
  messages: {
    both: {
      problem: "This type allows both `null` and `undefined`, so its readers cannot tell what each of them means.",
      refactor: "keep one of them, and turn the other into it where the value is read. If the two mean different things, give each a name in a union of its own.",
    },
    optional: {
      problem: "`?` already allows `undefined` here, and the type allows `null` too, so there are two ways to give no value.",
      refactor: "drop `| null` and leave the value out, or drop the `?` and always pass `null` for none.",
    },
  },
  create(context) {
    return {
      TSUnionType(node: Rule.Node) {
        const union = asTs<TSESTree.TSUnionType>(node);
        if (union.parent.type === "TSUnionType") return;
        const parts = partsOf(union);
        if (!hasNull(parts)) return;
        if (hasUndefined(parts)) context.report({ node, messageId: "both" });
        else if (isTypeOfOptional(union)) context.report({ node, messageId: "optional" });
      },
    };
  },
});
