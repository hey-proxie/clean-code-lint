import type { AST, Rule } from "eslint";

/** A report at a place in the file, as the plugin makes them. */
export type LocatedReport = Rule.ReportDescriptor & { loc: AST.SourceLocation };
