import type { Rule } from "eslint";
import { defineRule } from "../../lib/define-rule.ts";
import { asTs, type TSESTree } from "../../lib/ast.ts";
import { declaredVariables, isAmbient, isAnonymousFunctionOrClass, isBindableName, isEsModuleFile, isExportedDeclaration, isInImportOrExport, isNameFree, isShorthand, lowerFirstWord, receivesNamedFunction, renameAll, usesEval, variableIdentifiers } from "../../lib/naming.ts";
import type { Node } from "../../lib/ast.types.ts";
import type { VariableT } from "../../lib/naming.types.ts";
import type { Candidate, Encoding, LintedFile, MaybeKeyed, MaybeWithParameters, Member, NamedKey, RenameTarget } from "./no-encodings.types.ts";

const MEMBER_PREFIX = /^m_(?=.)/;
const HUNGARIAN = /^(str|sz)(?=[A-Z])/;
const INTERFACE_PREFIX = /^I(?=[A-Z][a-z])/;
/** Words that start with `I` and a capital, so a name starting with them has no `I` prefix (`IFrameProps`). */
const I_WORDS = /^IFrame(?![a-z])/;

const INTERFACE_MESSAGE = {
  why: "The prefix tells every caller a detail they do not need, and has to be removed everywhere when the interface becomes a class.",
  problem: "Interface `{{name}}` is prefixed with `I`; without it the name is `{{suggestion}}`.",
  refactor: "drop the `I` and leave the interface unadorned; if the interface and its implementation need different names, encode the implementation (`ShapeFactoryImp`).",
};

function memberCollectors(members: Member[]): Rule.RuleListener {
  const collectMember = (node: unknown) => { members.push(asTs<Member>(node)); };
  return {
    PropertyDefinition: collectMember,
    MethodDefinition: collectMember,
    AccessorProperty: collectMember,
    TSAbstractPropertyDefinition: collectMember,
    TSAbstractMethodDefinition: collectMember,
    TSAbstractAccessorProperty: collectMember,
  };
}

function allCandidates(file: LintedFile, members: Member[], parameterProperties: TSESTree.TSParameterProperty[]): Candidate[] {
  return [
    ...declaredVariables(file.sourceCode).map((variable) => variableCandidate(variable, file)),
    ...members.map((member) => memberCandidate(member, file)),
    ...parameterProperties.map(parameterPropertyCandidate),
  ].filter((candidate): candidate is Candidate => candidate !== null);
}

function variableCandidate(variable: VariableT, file: LintedFile): Candidate | null {
  const first = asTs<TSESTree.Identifier>(variable.defs[0].name);
  if (isInParameterProperty(first)) return null;
  const encoding = variable.defs.some(isInterfaceDefinition) ? interfaceEncoding(variable.name) : memberEncoding(variable.name);
  if (!encoding) return null;
  const isFixable = isEsModuleFile(file.sourceCode) && canRenameVariable(variable, encoding, file.filename);
  return nameCandidate(first, encoding, isFixable ? (fixer) => renameAll(fixer, variableIdentifiers(variable), { from: variable.name, to: encoding.suggestion }) : null);
}

function isInParameterProperty(identifier: Node): boolean {
  const parent = identifier.parent;
  return parent?.type === "TSParameterProperty" || (parent?.type === "AssignmentPattern" && parent.parent?.type === "TSParameterProperty");
}

function interfaceEncoding(name: string): Encoding | null {
  return INTERFACE_PREFIX.test(name) && !I_WORDS.test(name) ? { messageId: "interfacePrefix", prefix: "I", suggestion: name.slice(1) } : null;
}

/** The encoding the binding or member `name` carries, and the name without it. */
function memberEncoding(name: string): Encoding | null {
  const prefix = MEMBER_PREFIX.exec(name)?.[0] ?? HUNGARIAN.exec(name)?.[0];
  if (!prefix) return null;
  return { messageId: prefix === "m_" ? "memberPrefix" : "hungarian", prefix, suggestion: lowerFirstWord(name.slice(prefix.length)) };
}

function isInterfaceDefinition(definition: VariableT["defs"][number]): boolean {
  return asTs(definition.node).type === "TSInterfaceDeclaration";
}

function canRenameVariable(variable: VariableT, encoding: Encoding, filename: string): boolean {
  const isForInterface = encoding.messageId === "interfacePrefix";
  const definitionNames = variable.defs.map((definition) => asTs(definition.name));
  if (variable.defs.some((definition) => !isRenamableDefinition(definition, { forInterface: isForInterface })) || definitionNames.some((name) => isAmbient(name, filename) || isExportedDeclaration(name))) return false;
  const identifiers = variableIdentifiers(variable);
  if (identifiers.some((identifier) => isShorthand(identifier) || isInImportOrExport(identifier) || receivesNamedFunction(identifier))) return false;
  const newName = encoding.suggestion;
  return isBindableName(newName) && !isEncoded(newName) && isNameFree(variable.scope, newName) && !usesEval(variable.scope);
}

/** Whether the rename may change the declaration `definition`: a local variable or a plain identifier parameter, or, `forInterface` (for `I`), an interface. */
function isRenamableDefinition(definition: VariableT["defs"][number], { forInterface }: RenameTarget): boolean {
  const name = asTs(definition.name);
  if (forInterface) return isInterfaceDefinition(definition);
  if (definition.type === "Variable") return true;
  if (definition.type !== "Parameter") return false;
  const owner = name.parent as MaybeWithParameters | undefined;
  return owner?.params?.includes(name) ?? false;
}

function isEncoded(name: string): boolean {
  return memberEncoding(name) !== null || interfaceEncoding(name) !== null;
}

/** The report for `identifier`, whose name carries `encoding`, fixed by `rename`; a `#private` name keeps its `#` in the message and the new name. */
function nameCandidate(identifier: NamedKey, encoding: Encoding, rename: Candidate["rename"]): Candidate {
  const sigil = identifier.type === "PrivateIdentifier" ? "#" : "";
  const newName = `${sigil}${encoding.suggestion}`;
  return { messageId: encoding.messageId, node: identifier, data: { name: `${sigil}${identifier.name}`, prefix: encoding.prefix, suggestion: newName }, newName, rename };
}

function memberCandidate(member: Member, file: LintedFile): Candidate | null {
  const key = namedKey(member);
  if (!key) return null;
  const encoding = memberEncoding(key.name);
  if (!encoding) return null;
  const isFixable = /^[A-Za-z_$][\w$]*$/.test(encoding.suggestion) && !isEncoded(encoding.suggestion) && canRenameMember(member, file);
  return nameCandidate(key, encoding, isFixable ? privateRename(member as TSESTree.PropertyDefinition, encoding, file) : null);
}

/** The key of `member` when it is not computed and is a name or a `#private` name. */
function namedKey(member: Member): NamedKey | null {
  if (member.computed) return null;
  const key = member.key;
  return key.type === "Identifier" || key.type === "PrivateIdentifier" ? key : null;
}

function canRenameMember(member: Member, file: LintedFile): member is TSESTree.PropertyDefinition {
  if (member.type !== "PropertyDefinition" || member.computed || member.key.type !== "PrivateIdentifier") return false;
  return isEsModuleFile(file.sourceCode) && !isAmbient(member, file.filename) && !isAnonymousFunctionOrClass(member.value);
}

/**
 * Renames the `#private` field `member` to the suggestion of its `encoding`: each `#name` in `file` that refers to it, when
 * the new name appears nowhere in the class.
 */
function privateRename(member: TSESTree.PropertyDefinition, encoding: Encoding, file: LintedFile) {
  const key = member.key as TSESTree.PrivateIdentifier;
  const body = member.parent as TSESTree.ClassBody;
  const inClass = file.privates.filter((identifier) => within(identifier, body));
  if (inClass.some((identifier) => identifier.name === encoding.suggestion)) return null;
  const own = inClass.filter((identifier) => identifier.name === key.name && privateOwner(identifier) === body);
  return (fixer: Rule.RuleFixer) =>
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

function parameterPropertyCandidate(node: TSESTree.TSParameterProperty): Candidate | null {
  const identifier = node.parameter.type === "AssignmentPattern" ? node.parameter.left : node.parameter;
  if (identifier.type !== "Identifier") return null;
  const encoding = memberEncoding(identifier.name);
  return encoding ? nameCandidate(identifier, encoding, null) : null;
}

/**
 * Reports through `context` each candidate in `all` once (a class name is bound both around the class and inside it). Two
 * renames to the same new name would collide with each other, so neither is applied.
 */
function reportAll(context: Rule.RuleContext, all: Candidate[]): void {
  const byStart = new Map(all.map((candidate) => [candidate.node.range[0], candidate]));
  const counts = new Map<string, number>();
  for (const candidate of byStart.values()) if (candidate.rename) counts.set(candidate.newName, (counts.get(candidate.newName) ?? 0) + 1);
  for (const candidate of byStart.values()) {
    const rename = counts.get(candidate.newName) === 1 ? candidate.rename : null;
    context.report({ node: candidate.node as never, messageId: candidate.messageId, data: candidate.data, ...(rename ? { fix: rename } : {}) });
  }
}

const noEncodings = defineRule({
  name: "no-encodings",
  type: "suggestion",
  description: "Leave type and scope encodings out of names: no `m_` member prefix, no Hungarian `str`/`sz` prefix, no `I` on interfaces.",
  why: "The editor and the compiler already know the type and the scope; a prefix makes the name harder to read, and goes stale when they change.",
  source: { entry: "NAM-09", title: "Clean Code, 2nd Edition", section: "chapter 4 Meaningful Names § Member Prefixes" },
  fixable: "code",
  messages: {
    memberPrefix: {
      problem: "`{{name}}` starts with the member prefix `m_`; without it the name is `{{suggestion}}`.",
      refactor: "drop the prefix, and keep classes and functions small enough that their members need no marker.",
    },
    hungarian: {
      problem: "`{{name}}` encodes its type in the Hungarian prefix `{{prefix}}`; without it the name is `{{suggestion}}`.",
      refactor: "drop the prefix and let the declared type say what the value is.",
    },
    interfacePrefix: INTERFACE_MESSAGE,
  },
  create(context) {
    const file: LintedFile = { sourceCode: context.sourceCode, filename: context.filename, privates: [] };
    const members: Member[] = [];
    const parameterProperties: TSESTree.TSParameterProperty[] = [];
    return {
      ...memberCollectors(members),
      PrivateIdentifier: (node: unknown) => { file.privates.push(asTs<TSESTree.PrivateIdentifier>(node)); },
      TSParameterProperty: (node: unknown) => { parameterProperties.push(asTs<TSESTree.TSParameterProperty>(node)); },
      "Program:exit": () => reportAll(context, allCandidates(file, members, parameterProperties)),
    } as Rule.RuleListener;
  },
});

export default noEncodings;
