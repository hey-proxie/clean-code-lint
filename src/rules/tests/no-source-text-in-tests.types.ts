import type { SourceCode } from "eslint";

import type { TSESTree } from "../../lib/ast.ts";

/** A node as written, with the file it is in: what the constants it names are looked up through. */
export interface Written {
  sourceCode: SourceCode;
  node: TSESTree.Node;
}
