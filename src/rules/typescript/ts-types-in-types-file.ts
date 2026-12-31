import path from "node:path";

import type { Rule } from "eslint";

import { asTs, type TSESTree } from "../../lib/ast.ts";
import type { Node } from "../../lib/ast.types.ts";
import { defineTypescriptRule } from "../../lib/define-rule.ts";
import { pathNames } from "../../lib/path-names.ts";
import { shortQuote } from "../../lib/quote.ts";
import { lookUp } from "../../lib/scopes.ts";
import type { InlineShape, TypeDeclaration, TypeDefinition } from "./ts-types-in-types-file.types.ts";

/** A file that is there for types: `invoice.types.ts`, `index.types.ts`, `types.ts` or a declaration file. */
const TYPES_FILE = /(?:^|\.)(?:types\.[cm]?tsx?|d\.[cm]?ts)$/;

/** The directory of the types a whole project shares, such as `src/types/`. */
const TYPES_DIRECTORY = "types";

const DECLARATIONS: ReadonlySet<string> = new Set(["TSInterfaceDeclaration", "TSTypeAliasDeclaration"]);

/** The types that give a new shape. A name, an array, a tuple or a union only puts other types together. */
const INLINE_SHAPES: ReadonlySet<string> = new Set(["TSTypeLiteral", "TSFunctionType", "TSConstructorType", "TSMappedType"]);

export default defineTypescriptRule({
  name: "ts-types-in-types-file",
  type: "suggestion",
  description: "Define a type in a types file (`invoice.types.ts`, `index.types.ts` or a shared `types/`), and import it where it is used.",
  why: "A shape written among the code hides what the code does, and has no name to import, so the next file that needs it writes it again.",
  source: { entry: "TS-17", title: "Defect measured in atomaut", section: "the same shapes written out in many files" },
  messages: {
    declaration: {
      problem: "The type `{{name}}` is defined among the code of `{{file}}`.",
      refactor: "move it to `{{typesFile}}`, to `index.types.ts` if the whole directory uses it, or to the project's shared types, and import it with `import type`.",
    },
    inline: {
      problem: "`{{type}}` defines a type in the place where it is used.",
      refactor: "name it after what it holds, define it in `{{typesFile}}` (or `index.types.ts`, or the project's shared types), and import it with `import type`.",
    },
  },
  create(context) {
    if (isTypesFile(context)) return {};
    const definitions = new Set<TypeDefinition>();
    return {
      ...Object.fromEntries([...DECLARATIONS, ...INLINE_SHAPES].map((type) => [type, (node: unknown) => addDefinition(definitions, asTs(node))])),
      TSTypeQuery: (node: unknown) => dropTiedDefinition(context, definitions, asTs(node)),
      "Program:exit": () => definitions.forEach((definition) => report(context, definition)),
    };
  },
});

function isTypesFile(context: Rule.RuleContext): boolean {
  if (TYPES_FILE.test(path.basename(context.filename))) return true;
  return pathNames(context.filename, context.cwd).some(({ name, messageId }) => messageId === "directory" && name === TYPES_DIRECTORY);
}

/** Adds `node` to `definitions`, unless it is part of another definition or adds to a type that has a home already. */
function addDefinition(definitions: Set<TypeDefinition>, node: TypeDefinition): void {
  if (outermostDefinition(node) === node && !isAugmentation(node)) definitions.add(node);
}

/** Takes the definition `query` is part of out of `definitions` when it is made from a value of the file `context` lints: the value need not be exported for it. */
function dropTiedDefinition(context: Rule.RuleContext, definitions: Set<TypeDefinition>, query: TSESTree.TSTypeQuery): void {
  const definition = outermostDefinition(query);
  if (definition && readsOwnValue(context, query)) definitions.delete(definition);
}

/** The definition `node` is part of that is in no other one, which can be `node` itself: a literal inside an interface is part of the interface. */
function outermostDefinition(node: Node): TypeDefinition | null {
  let outermost: TypeDefinition | null = null;
  for (let current: Node | undefined = node; current; current = current.parent) {
    if (isDeclaration(current)) return current;
    if (isInlineShape(current)) outermost = current;
  }
  return outermost;
}

function isDeclaration(node: Node): node is TypeDeclaration {
  return DECLARATIONS.has(node.type);
}

function isInlineShape(node: Node): node is InlineShape {
  return INLINE_SHAPES.has(node.type);
}

/** Whether `definition` is in a `declare global` or a `declare module "…"`. */
function isAugmentation(definition: TypeDefinition): boolean {
  for (let current: Node | undefined = definition; current; current = current.parent) {
    if (current.type === "TSModuleDeclaration") return current.kind === "global" || current.id.type === "Literal";
  }
  return false;
}

/** Whether `query` is a `typeof` of a value the file `context` lints declares. */
function readsOwnValue(context: Rule.RuleContext, query: TSESTree.TSTypeQuery): boolean {
  let name: Node = query.exprName;
  while (name.type === "TSQualifiedName") name = name.left;
  if (name.type !== "Identifier") return false;
  const variable = lookUp(context.sourceCode.getScope(query as never), name.name);
  return variable !== null && variable.defs.every((definition) => definition.type !== "ImportBinding");
}

function report(context: Rule.RuleContext, definition: TypeDefinition): void {
  const file = path.basename(context.filename);
  const typesFile = typesFileFor(file);
  if (isDeclaration(definition)) context.report({ node: definition.id as never, messageId: "declaration", data: { name: definition.id.name, file, typesFile } });
  else context.report({ node: definition as never, messageId: "inline", data: { type: shortQuote(context.sourceCode.getText(definition as never)), typesFile } });
}

/** The types file that goes with `file`: `invoice.types.ts` for `invoice.ts`, `invoice.tsx` and `invoice.test.ts`. */
export function typesFileFor(file: string): string {
  return `${file.replace(/(?:\.(?:test|spec))?\.[^.]+$/, "")}.types.ts`;
}
