import type { Rule, SourceCode } from "eslint";

import { asTs, type TSESTree } from "../../lib/ast.ts";
import { defineTypescriptRule } from "../../lib/define-rule.ts";
import { lookUp } from "../../lib/scopes.ts";

/** Which of the messages `union`, a type in `sourceCode`, earns, and none when it says "nothing" in one way. */
function problemOf(union: TSESTree.TSUnionType, sourceCode: SourceCode): "both" | "optional" | "partial" | undefined {
  const parts = partsOf(union);
  if (!hasNull(parts)) return undefined;
  if (hasUndefined(parts)) return "both";
  if (isTypeOfOptional(union)) return "optional";
  return isFieldInPartial(union, sourceCode) ? "partial" : undefined;
}

/** The parts of `union`, with the parts of a union inside it. */
function partsOf(union: TSESTree.TSUnionType): TSESTree.TypeNode[] {
  return union.types.flatMap((part) => (part.type === "TSUnionType" ? partsOf(part) : [part]));
}

const hasNull = (parts: readonly TSESTree.TypeNode[]): boolean => parts.some(({ type }) => type === "TSNullKeyword");
const hasUndefined = (parts: readonly TSESTree.TypeNode[]): boolean => parts.some(({ type }) => type === "TSUndefinedKeyword");

/**
 * Whether `union` is the whole type of a parameter, a field or a property marked `?`, which adds `undefined` to it. The `?` of a method, `read?(): string | null`, says
 * that the method may be missing and adds nothing to what it answers. The `?` of a mapped type, `{ [K in Name]?: string | null }`, is that of each of its fields.
 */
function isTypeOfOptional(union: TSESTree.TSUnionType): boolean {
  const annotation = union.parent;
  if (annotation.type === "TSMappedType") return annotation.optional === true || annotation.optional === "+";
  if (annotation.type !== "TSTypeAnnotation") return false;
  const owner = annotation.parent;
  if (owner.type === "TSMethodSignature") return false;
  return "optional" in owner && owner.optional === true;
}

/** Whether `union` is the whole type of a field of an object type written inside `Partial<…>` in `sourceCode`, which marks each of its fields `?`. */
function isFieldInPartial(union: TSESTree.TSUnionType, sourceCode: SourceCode): boolean {
  const field = union.parent.parent;
  return field?.type === "TSPropertySignature" && field.parent.type === "TSTypeLiteral" && isInPartial(field.parent, sourceCode);
}

/** Whether `type` is what a `Partial<…>` in `sourceCode` is given: the whole of it, a part of an intersection or a union, as in `Partial<Row & { … }>`, or inside `Readonly`. */
function isInPartial(type: TSESTree.Node, sourceCode: SourceCode): boolean {
  const whole = wholeOf(type);
  const generic = genericAround(whole);
  if (generic === undefined) return false;
  return isBuiltIn(generic, "Partial", sourceCode) || (isBuiltIn(generic, "Readonly", sourceCode) && isInPartial(generic, sourceCode));
}

/** The intersection or union that `type` is a part of, the outermost one, or `type` when it is a part of none. */
function wholeOf(type: TSESTree.Node): TSESTree.Node {
  const { parent } = type;
  return parent?.type === "TSIntersectionType" || parent?.type === "TSUnionType" ? wholeOf(parent) : type;
}

/** The generic type that `type` is the argument of: `Partial<string>` for the `string` in it. */
function genericAround(type: TSESTree.Node): TSESTree.TSTypeReference | undefined {
  const reference = type.parent?.type === "TSTypeParameterInstantiation" ? type.parent.parent : undefined;
  return reference?.type === "TSTypeReference" ? reference : undefined;
}

/** Whether the type that `generic` names is TypeScript's own `name`, and not one of that name which `sourceCode` declares or imports. */
function isBuiltIn(generic: TSESTree.TSTypeReference, name: string, sourceCode: SourceCode): boolean {
  const { typeName } = generic;
  return typeName.type === "Identifier" && typeName.name === name && lookUp(sourceCode.getScope(typeName as never), name) === null;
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
    partial: {
      problem: "`Partial` lets this field be left out, and its type allows `null` too, so there are two ways to give no value.",
      refactor: "drop `| null` and leave the value out, or move the field out of `Partial` and always pass `null` for none.",
    },
  },
  create(context) {
    return {
      TSUnionType(node: Rule.Node) {
        const union = asTs<TSESTree.TSUnionType>(node);
        if (union.parent.type === "TSUnionType") return;
        const messageId = problemOf(union, context.sourceCode);
        if (messageId !== undefined) context.report({ node, messageId });
      },
    };
  },
});
