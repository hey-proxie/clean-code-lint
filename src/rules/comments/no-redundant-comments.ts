import type { Rule, SourceCode } from "eslint";
import { commentsBefore } from "../../lib/comments.ts";
import { defineRule } from "../../lib/define-rule.ts";
import { asTs, type TSESTree } from "../../lib/ast.ts";
import { isDirectiveComment, isDocumentComment, removeComment } from "../../lib/safe-fix.ts";
import { commentLines, joinLines, nameWords, proseWords, replaceCommentText, withoutLines } from "../../lib/comment-text.ts";
import type { Comment } from "../../lib/ast.types.ts";
import type { KeyForm } from "../../lib/classes.types.ts";
import type { CommentLine } from "../../lib/comment-text.types.ts";
import type { DocumentParts, Documented, MaybeComputed, MaybeIdentified, Named } from "./no-redundant-comments.types.ts";

/** Words a comment may add without saying anything the name does not: stop words and accessor verbs (CMT-03). */
const IGNORED_WORDS = new Set(["the", "a", "an", "this", "of", "for", "to", "returns", "gets", "sets"]);

/** A `@param` tag with no `{type}`: its name, and the description on the tag line. */
const PARAM_TAG = /^@param[ \t]+([\w$]+)[ \t]*(?:-[ \t]*)?(.*)$/;

const contentWords = (text: string) => proseWords(text).filter((word) => !IGNORED_WORDS.has(word));

/** Declarations named by their `id`. */
const NAMED_BY_ID = new Set(["FunctionDeclaration", "TSDeclareFunction", "ClassDeclaration", "TSInterfaceDeclaration", "TSTypeAliasDeclaration", "TSEnumDeclaration", "TSEnumMember"]);

/**
 * Reports the doc comment of `node` in `context` once, keeping `seen` of those done: as a whole when it only restates the
 * name, else each `@param` tag that does.
 */
function checkDocumentComment(context: Rule.RuleContext, seen: Set<Comment>, node: TSESTree.Node): void {
  const sourceCode = context.sourceCode;
  const comment = documentCommentOf(sourceCode, node);
  if (!comment || seen.has(comment)) return;
  seen.add(comment);
  const documented: Documented = { comment, parts: documentParts(comment), words: declarationWords(node) };
  if (onlyRestatesName(documented.parts, documented.words)) {
    context.report({ loc: comment.loc, messageId: "restatesName", data: { name: shownName(sourceCode, node) }, fix: (fixer) => removeComment(fixer, sourceCode, comment) });
    return;
  }
  reportRedundantParameters(context, documented);
}

/** The text in `sourceCode` a report names the declaration `node` by: its key, its id, or the whole node. */
function shownName(sourceCode: SourceCode, node: TSESTree.Node): string {
  return sourceCode.getText(("key" in node && node.key ? node.key : ("id" in node && node.id ? node.id : node)) as never);
}

/** Whether a doc comment's `parts`, with no tags, say nothing the `words` of its declaration's name do not. */
function onlyRestatesName(parts: DocumentParts, words: string[] | null): boolean {
  return words !== null && !parts.hasTags && restatesName(parts.description, words);
}

/** Reports each redundant `@param` tag of `documented` in `context`; the first report carries the fix that drops them all. */
function reportRedundantParameters(context: Rule.RuleContext, documented: Documented): void {
  const start = documented.comment.loc.start.line;
  for (const [index, parameter] of documented.parts.redundantParams.entries()) {
    const loc = { start: { line: start + parameter.lines[0], column: 0 }, end: documented.comment.loc.end };
    context.report({ loc, messageId: "restatesParam", data: { name: parameter.name }, ...(index === 0 ? { fix: parametersFix(context.sourceCode, documented) } : {}) });
  }
}

function parametersFix(sourceCode: SourceCode, { comment, parts, words }: Documented) {
  return (fixer: Rule.RuleFixer) => {
    const drop = new Set(parts.redundantParams.flatMap((parameter) => parameter.lines));
    const value = remainingText(comment, parts.lines, drop);
    if (onlyRestatesName(documentParts({ ...comment, value } as Comment), words)) return removeComment(fixer, sourceCode, comment);
    return replaceCommentText({ fixer, sourceCode }, comment, value);
  };
}

/** The words the doc comment of `node` may repeat: its name's, and for a constructor its class's name and "default constructor". */
function declarationWords(node: TSESTree.Node): string[] | null {
  if (isConstructor(node)) {
    const owner = node.parent.parent as TSESTree.ClassDeclaration | TSESTree.ClassExpression;
    return ["default", "constructor", ...(owner.id ? nameWords(owner.id.name) : [])];
  }
  const name = declarationName(node);
  return name === null ? null : nameWords(name);
}

function isConstructor(node: TSESTree.Node): node is TSESTree.MethodDefinition | TSESTree.TSAbstractMethodDefinition {
  const isMethod = node.type === "MethodDefinition" || node.type === "TSAbstractMethodDefinition";
  return isMethod && node.kind === "constructor";
}

/** The name the declaration `node` declares, or `null` when it has none this rule can compare (a computed key, a destructuring). */
function declarationName(node: TSESTree.Node): string | null {
  if (NAMED_BY_ID.has(node.type)) {
    const id = (node as MaybeIdentified).id;
    return id ? keyName(id, { computed: false }) : null;
  }
  if (node.type === "VariableDeclaration") {
    const [only, ...rest] = node.declarations;
    return rest.length === 0 && only.id.type === "Identifier" ? only.id.name : null;
  }
  if ("key" in node && node.key) return keyName(node.key as Named, { computed: Boolean((node as MaybeComputed).computed) });
  return null;
}

function keyName(key: Named, { computed }: KeyForm): string | null {
  if (computed) return null;
  if (key.type === "Identifier" || key.type === "PrivateIdentifier") return key.name ?? null;
  return key.type === "Literal" && typeof key.value === "string" ? key.value : null;
}

/** The doc comment in `sourceCode` directly above `node`, if any. */
function documentCommentOf(sourceCode: SourceCode, node: TSESTree.Node): Comment | null {
  const anchor = anchorOf(node);
  const comment = commentsBefore(sourceCode, anchor).at(-1);
  if (!comment || !isDocumentComment(comment) || isDirectiveComment(comment)) return null;
  return comment.loc.end.line >= anchor.loc.start.line - 1 ? comment : null;
}

/** The node the doc comment of `node` sits above: the `export` around it, if any. */
function anchorOf(node: TSESTree.Node): TSESTree.Node {
  const parent = node.parent;
  return parent?.type === "ExportNamedDeclaration" || parent?.type === "ExportDefaultDeclaration" ? parent : node;
}

/** The text of `comment` left after dropping `drop` from its `lines`, with the blank lines it would leave before its end dropped too. */
function remainingText(comment: Comment, lines: CommentLine[], drop: Set<number>): string {
  for (let index = lines.length - 2; index > 0 && (drop.has(index) || lines[index].content.trim() === ""); index -= 1) drop.add(index);
  return joinLines(comment, withoutLines(comment, lines, drop));
}

function documentParts(comment: Comment): DocumentParts {
  const lines = commentLines(comment);
  const sections = tagSections(lines);
  const firstTag = sections[0]?.[0] ?? lines.length;
  const redundantParameters = sections.flatMap((section) => redundantParameter(lines, section));
  const description = lines.slice(0, firstTag).map((line) => line.content).join("\n");
  return { lines, description, hasTags: sections.length > 0 || description.includes("@"), redundantParams: redundantParameters };
}

/** The `@param` tag on the `lines` at `section`, as a one-item list when its description is empty or only its name split into words. */
function redundantParameter(lines: CommentLine[], section: number[]): DocumentParts["redundantParams"] {
  const match = PARAM_TAG.exec(lines[section[0]].content.trim());
  if (!match) return [];
  const description = [match[2], ...section.slice(1).map((index) => lines[index].content)].join(" ");
  const words = contentWords(description);
  const doesRepeat = words.length === 0 || words.join(" ") === nameWords(match[1]).join(" ");
  return doesRepeat ? [{ name: match[1], lines: section }] : [];
}

/** The tags among a doc comment's `lines`, each as the indexes of its lines: the line it starts on and the lines continuing it. */
function tagSections(lines: CommentLine[]): number[][] {
  const sections: number[][] = [];
  for (const [index, line] of lines.entries()) {
    if (line.content.trimStart().startsWith("@")) sections.push([index]);
    else if (line.content.trim() !== "") sections.at(-1)?.push(index);
  }
  return sections;
}

/** Whether every content word of `text` is one of the name's `words`. A text with no content words is not reported. */
function restatesName(text: string, words: string[]): boolean {
  const found = contentWords(text);
  return found.length > 0 && found.every((word) => words.includes(word));
}

const DECLARATIONS = [
  "FunctionDeclaration",
  "TSDeclareFunction",
  "ClassDeclaration",
  "VariableDeclaration",
  "TSInterfaceDeclaration",
  "TSTypeAliasDeclaration",
  "TSEnumDeclaration",
  "TSEnumMember",
  "MethodDefinition",
  "TSAbstractMethodDefinition",
  "PropertyDefinition",
  "TSAbstractPropertyDefinition",
  "AccessorProperty",
  "TSPropertySignature",
  "TSMethodSignature",
  "Property",
];

export default defineRule({
  name: "no-redundant-comments",
  type: "suggestion",
  description: "Delete doc comments and `@param` tags that only restate the name.",
  why: "A comment that repeats the name tells a reader nothing, and teaches them to skip the comments that do matter.",
  source: { entry: "CMT-03", title: "Clean Code, 2nd Edition", section: "chapter 5 Comments § Redundant Comments, § Noise Comments" },
  fixable: "code",
  messages: {
    restatesName: {
      problem: "This doc comment only restates the name `{{name}}`.",
      refactor: "delete it and let the name speak; if the reader needs more, write what the name cannot say (why, units, limits, edge cases).",
    },
    restatesParam: {
      problem: "The `@param` tag for `{{name}}` only repeats the parameter's name.",
      refactor: "delete the tag; a mandated comment that repeats the signature is clutter. Keep a `@param` only when it says what the name cannot.",
    },
  },
  create(context) {
    const seen = new Set<Comment>();
    const check = (listenerNode: unknown) => checkDocumentComment(context, seen, asTs(listenerNode));
    return Object.fromEntries(DECLARATIONS.map((type) => [type, check]));
  },
});
