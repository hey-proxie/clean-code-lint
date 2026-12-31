import ts from "typescript";

/** What a doc comment can document: the declarations `ai-no-inline-comments` lets one stand on. */
const DOCUMENTED: ReadonlySet<ts.SyntaxKind> = new Set([
  ts.SyntaxKind.FunctionDeclaration, ts.SyntaxKind.ClassDeclaration, ts.SyntaxKind.VariableStatement, ts.SyntaxKind.ExportAssignment,
  ts.SyntaxKind.InterfaceDeclaration, ts.SyntaxKind.TypeAliasDeclaration, ts.SyntaxKind.EnumDeclaration, ts.SyntaxKind.ModuleDeclaration,
  ts.SyntaxKind.MethodDeclaration, ts.SyntaxKind.Constructor, ts.SyntaxKind.GetAccessor, ts.SyntaxKind.SetAccessor, ts.SyntaxKind.PropertyDeclaration,
  ts.SyntaxKind.PropertySignature, ts.SyntaxKind.MethodSignature, ts.SyntaxKind.IndexSignature, ts.SyntaxKind.EnumMember,
  ts.SyntaxKind.PropertyAssignment, ts.SyntaxKind.ShorthandPropertyAssignment,
]);

/**
 * Where each thing a doc comment can document starts in `source`, outside the functions: a function's own comment says what happens in it.
 * @param source the file
 */
export function documentedPlaces(source: ts.SourceFile): Set<number> {
  const places = new Set<number>();
  const visit = (node: ts.Node): void => {
    if (DOCUMENTED.has(node.kind)) places.add(node.getStart(source));
    if (!ts.isFunctionLike(node) || !("body" in node)) ts.forEachChild(node, visit);
  };
  visit(source);
  return places;
}
