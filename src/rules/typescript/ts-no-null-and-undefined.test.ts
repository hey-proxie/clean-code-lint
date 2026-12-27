import { runRuleTests } from "../../testing/run-rule-tests.ts";
import rule from "./ts-no-null-and-undefined.ts";

runRuleTests("ts-no-null-and-undefined", rule, {
  valid: [
    { name: "null alone", code: "function read(body: string | null): void {}" },
    { name: "undefined alone", code: "function read(body: string | undefined): void {}" },
    { name: "an optional parameter", code: "function read(body?: string): void {}" },
    { name: "an optional field that also says undefined", code: "type Row = { body?: string | undefined };" },
    { name: "an optional list whose items may be null, which are two different questions", code: "type Row = { labels?: (string | null)[] };" },
    { name: "an optional function that answers null", code: "type Row = { read?: () => string | null };" },
    { name: "an optional method that answers null, in an interface", code: "interface Host {\n  read?(url: string): string | null;\n}" },
    { name: "an optional method that answers null, in a type", code: "type Host = { read?(): string | null };" },
    { name: "an optional method that answers null, in a class", code: "declare class Host {\n  read?(): string | null;\n}" },
    { name: "null in one parameter and undefined in another", code: "function read(a: string | null, b: string | undefined): void {}" },
    { name: "plain JavaScript", filename: "file.js", code: "function read(body = null) { return body ?? undefined; }" },
  ],
  invalid: [
    { name: "a parameter with both", code: "function read(body: string | null | undefined): void {}", output: null, errors: [{ messageId: "both", line: 1 }] },
    { name: "a return type with both", code: "function read(): string | undefined | null { return null; }", output: null, errors: [{ messageId: "both" }] },
    { name: "a named type with both", code: "type Maybe<T> = T | null | undefined;", output: null, errors: [{ messageId: "both" }] },
    { name: "one report for a union inside a union", code: "type Body = (string | null) | undefined;", output: null, errors: [{ messageId: "both" }] },
    { name: "both in a list's items", code: "let bodies: (string | null | undefined)[];", output: null, errors: [{ messageId: "both" }] },
    { name: "an optional field that allows null", code: "type Row = {\n  body?: string | null;\n};", output: null, errors: [{ messageId: "optional", line: 2 }] },
    { name: "an optional parameter that allows null", code: "function read(body?: string | null): void {}", output: null, errors: [{ messageId: "optional" }] },
    { name: "an optional class field that allows null", code: "class Row {\n  body?: string | null;\n}", output: null, errors: [{ messageId: "optional", line: 2 }] },
    { name: "an optional parameter of an optional method", code: "type Host = { read?(url?: string | null): string };", output: null, errors: [{ messageId: "optional" }] },
    { name: "an optional method that answers both", code: "type Host = { read?(): string | null | undefined };", output: null, errors: [{ messageId: "both" }] },
    { name: "an optional field with all three gets one report", code: "type Row = { body?: string | null | undefined };", output: null, errors: [{ messageId: "both" }] },
    { name: "in a .tsx file", filename: "file.tsx", code: "type Props = { title?: string | null };", output: null, errors: [{ messageId: "optional" }] },
  ],
});
