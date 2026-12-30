import type { Rule } from "eslint";

import { asTs, type TSESTree } from "../../lib/ast.ts";
import { defineTypescriptRule } from "../../lib/define-rule.ts";

/** The empty value that `type` allows as one of its own members, `null` or `undefined`, and none for a type that is no union. */
function emptyMemberOf(type: TSESTree.TypeNode): "null" | "undefined" | undefined {
  if (type.type === "TSNullKeyword") return "null";
  if (type.type === "TSUndefinedKeyword") return "undefined";
  if (type.type !== "TSUnionType") return undefined;
  return type.types.map((part) => emptyMemberOf(part)).find((empty) => empty !== undefined);
}

/** Whether other files can import `alias`: it is exported where it is declared, or by name in a list. */
function isExported(alias: TSESTree.TSTypeAliasDeclaration): boolean {
  const { parent } = alias;
  if (parent.type === "ExportNamedDeclaration") return true;
  return parent.type === "Program" && parent.body.some((statement) => isListOf(statement, alias.id.name));
}

/** Whether `statement` exports what the file calls `name`, as `export { name }` or `export type { name as other }` does. A list with `from` names what another file holds. */
function isListOf(statement: TSESTree.Node, name: string): boolean {
  if (statement.type !== "ExportNamedDeclaration" || statement.source !== null) return false;
  return statement.specifiers.some(({ local }) => local.type === "Identifier" && local.name === name);
}

export default defineTypescriptRule({
  name: "ts-no-nullable-type-alias",
  type: "suggestion",
  description: "Give the empty case of an exported type a name, instead of `null` or `undefined`.",
  why: "The name of the type hides that it can be empty, and `null` does not say whether there was nothing, or nothing could be read.",
  source: { entry: "TS-19", title: "Defect measured in atomaut", section: "exported types that are something or null" },
  messages: {
    nullable: {
      problem: "The exported type `{{name}}` can be `{{empty}}`, and neither its name nor `{{empty}}` says what that means.",
      refactor: "name the case in the union, as in `\"no verdict\"` or `{ unreadable: string }`. If there is simply none, export the type without `{{empty}}` and write `{{name}} | {{empty}}` where it can be missing.",
    },
  },
  create(context) {
    return {
      TSTypeAliasDeclaration(node: Rule.Node) {
        const alias = asTs<TSESTree.TSTypeAliasDeclaration>(node);
        const { id, typeAnnotation: type } = alias;
        const empty = type.type === "TSUnionType" ? emptyMemberOf(type) : undefined;
        if (empty !== undefined && isExported(alias)) context.report({ node: id as never, messageId: "nullable", data: { name: id.name, empty } });
      },
    };
  },
});
