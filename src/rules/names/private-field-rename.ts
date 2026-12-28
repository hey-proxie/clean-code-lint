/** The rename `no-encodings` makes of a `#private` field: the names in the class that refer to it, and whether the new name is free. */
import type { TSESTree } from "../../lib/ast.ts";
import type { Node } from "../../lib/ast.types.ts";
import type { Candidate, Encoding, LintedFile, MaybeKeyed } from "./no-encodings.types.ts";

/**
 * Renames the `#private` field `member` to the suggestion of its `encoding`: each `#name` in `file` that refers to it, when
 * the new name appears nowhere in the class.
 */
export function privateRename(member: TSESTree.PropertyDefinition, encoding: Encoding, file: LintedFile): Candidate["rename"] {
  const key = member.key as TSESTree.PrivateIdentifier;
  const body = member.parent as TSESTree.ClassBody;
  const inClass = file.privates.filter((identifier) => within(identifier, body));
  if (inClass.some((identifier) => identifier.name === encoding.suggestion)) return null;
  const own = inClass.filter((identifier) => identifier.name === key.name && privateOwner(identifier) === body);
  return (fixer) =>
    own.map((identifier) => {
      const start = identifier.range[0] + (file.sourceCode.text[identifier.range[0]] === "#" ? 1 : 0);
      return fixer.replaceTextRange([start, start + key.name.length], encoding.suggestion);
    });
}

function within(node: Node, outer: Node): boolean {
  return node.range[0] >= outer.range[0] && node.range[1] <= outer.range[1];
}

/** The class body the `#name` in `identifier` refers to: the nearest one around it that declares that name. */
function privateOwner(identifier: TSESTree.PrivateIdentifier): Node | null {
  for (let current: Node | undefined = identifier.parent; current; current = current.parent) {
    if (current.type === "ClassBody" && declaredPrivateNames(current).has(identifier.name)) return current;
  }
  return null;
}

/** The `#private` names class `body` declares. */
function declaredPrivateNames(body: TSESTree.ClassBody): Set<string> {
  const names = new Set<string>();
  for (const member of body.body) {
    const key = (member as MaybeKeyed).key;
    if (key?.type === "PrivateIdentifier") names.add(key.name);
  }
  return names;
}
