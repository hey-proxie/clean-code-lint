/** Puts the types of a file that are to move at its end, one after the other, since TypeScript moves one stretch of a file at a time. */
import ts from "typescript";

import type { ParsedFile } from "../index.types.ts";
import type { NamedType, ReportedType, TypeEdits } from "./index.types.ts";
import { isNamedType } from "./node-kinds.ts";
import { canStandAlone, outerTypeParameters } from "./type-references.ts";

/**
 * The declarations among `reported` that can move.
 * @param parsed the file
 * @param reported the types the rule reports in it
 * @param typesText the text of the types file they go to, whose names are taken
 */
export function movableTypes(parsed: ParsedFile, reported: readonly ReportedType[], typesText: string): NamedType[] {
  const named = reported.filter((type) => isNamedType(type));
  const all = new Set<ts.Node>(named);
  return named.filter((type) => isMovable(parsed, type, all) && !declares(typesText, type.name.text));
}

/**
 * Whether `type` is not a default export, has a name nothing else in the file shares, and, in a function, reads nothing of the function.
 * @param parsed the file
 * @param type a type the rule reports
 * @param all the types that could move with it
 */
function isMovable(parsed: ParsedFile, type: NamedType, all: ReadonlySet<ts.Node>): boolean {
  if (type.modifiers?.some(({ kind }) => kind === ts.SyntaxKind.DefaultKeyword)) return false;
  const declarations = parsed.checker.getSymbolAtLocation(type.name)?.declarations ?? [];
  if (declarations.some((declaration) => !all.has(declaration))) return false;
  if (ts.isSourceFile(type.parent)) return true;
  return ts.isBlock(type.parent) && isOnlyUseOfName(parsed, type) && canLeaveFunction(parsed.checker, type, all);
}

function canLeaveFunction(checker: ts.TypeChecker, type: NamedType, all: ReadonlySet<ts.Node>): boolean {
  return outerTypeParameters(checker, type).length === 0 && canStandAlone(checker, type, all);
}

/**
 * Whether no other type or value of the file is declared by the name of `type`.
 * @param parsed the file
 */
function isOnlyUseOfName(parsed: ParsedFile, type: NamedType): boolean {
  const declaration = new RegExp(String.raw`\b(?:type|interface|class|enum|const|let|function|import)\s+${type.name.text}\b`, "g");
  return parsed.source.text.matchAll(declaration).toArray().length === 1;
}

function declares(text: string, name: string): boolean {
  return new RegExp(String.raw`\b(?:type|interface|import|class)\s+${name}\b|[{,]\s*(?:type\s+)?${name}\s*[,}]`).test(text);
}

/**
 * The edits that cut `types` out of their places, and their text with the comments above them.
 * @param parsed the file
 */
export function cutTypes(parsed: ParsedFile, types: readonly NamedType[]): TypeEdits {
  const { source } = parsed;
  const places = types.map((type) => ({ start: startWithComments(source, type), end: type.end }));
  return {
    edits: places.map(({ start, end }) => ({ start, end: end + emptyLinesAt(source.text.slice(end)), text: "" })),
    declarations: places.map(({ start, end }) => source.text.slice(start, end)),
  };
}

/**
 * The length of the line end and the empty lines `text` starts with.
 * @param text what follows a type
 */
function emptyLinesAt(text: string): number {
  return /^[ \t]*(?:\r?\n[ \t]*(?=\r?\n|$))*(?:\r?\n)?/.exec(text)?.[0].length ?? 0;
}

/**
 * Where the comments that belong to `type` begin: those with no empty line between them and it.
 * @param source the file
 */
function startWithComments(source: ts.SourceFile, type: NamedType): number {
  let start = type.getStart(source);
  const comments = ts.getLeadingCommentRanges(source.text, type.getFullStart()) ?? [];
  for (const { pos, end } of comments.toReversed()) {
    if (/\n\s*\n/.test(source.text.slice(end, start))) break;
    start = pos;
  }
  return start;
}
