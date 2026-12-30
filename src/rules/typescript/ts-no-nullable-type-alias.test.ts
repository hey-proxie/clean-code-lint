import { runRuleTests } from "../../testing/run-rule-tests.ts";
import rule from "./ts-no-nullable-type-alias.ts";

runRuleTests("ts-no-nullable-type-alias", rule, {
  valid: [
    { name: "a union whose empty case has a name", code: "export type Verdict = \"convinced\" | \"not convinced\" | \"no verdict\";" },
    { name: "a failed read with a name", code: "export type Roster = Agent[] | Unreadable;" },
    { name: "a type that stays in its file", code: "type Roster = Agent[] | null;" },
    { name: "null where the type is used, as an answer", code: "export function find(id: string): Agent | null { return null; }" },
    { name: "null where the type is used, as a parameter and a variable", code: "export function show(agent: Agent | null): void {}\nlet agent: Agent | undefined;" },
    { name: "a field that may be null", code: "export type Row = { body: string | null };" },
    { name: "a list whose items may be null", code: "export type Labels = (string | null)[];" },
    { name: "a function type that answers null", code: "export type Find = (id: string) => Agent | null;" },
    { name: "null inside a generic type", code: "export type Reading = Promise<Agent | null>;" },
    { name: "a name for null alone", code: "export type Nothing = null;" },
    { name: "the word null as a text", code: "export type Word = \"null\" | \"undefined\";" },
    { name: "an interface", code: "export interface Row {\n  body: string | null;\n}" },
    { name: "a list that exports another type", code: "type Roster = Agent[] | null;\ntype Row = { roster: Roster };\nexport type { Row };" },
    { name: "a type of the same name from another file", code: "type Roster = Agent[] | null;\nexport type { Roster } from \"./roster.ts\";" },
    { name: "plain JavaScript", filename: "file.js", code: "export const roster = null;" },
  ],
  invalid: [
    { name: "something or null", code: "export type Roster = Agent[] | null;", output: null, errors: [{ messageId: "nullable", data: { name: "Roster", empty: "null" }, line: 1, column: 13 }] },
    { name: "something or undefined", code: "export type Key = string | undefined;", output: null, errors: [{ messageId: "nullable", data: { name: "Key", empty: "undefined" } }] },
    { name: "null among named cases", code: "export type Verdict = \"convinced\" | null | \"not convinced\";", output: null, errors: [{ messageId: "nullable" }] },
    { name: "null in a union inside the union", code: "export type Verdict = (\"convinced\" | null) | \"not convinced\";", output: null, errors: [{ messageId: "nullable" }] },
    { name: "a generic type", code: "export type Maybe<T> = T | null;", output: null, errors: [{ messageId: "nullable" }] },
    { name: "null first, on lines of their own", code: "export type Login =\n  | null\n  | { name: string };", output: null, errors: [{ messageId: "nullable", line: 1 }] },
    { name: "a type exported in a list", code: "type Roster = Agent[] | null;\nexport type { Roster };", output: null, errors: [{ messageId: "nullable", line: 1 }] },
    { name: "a type exported in a list by another name", code: "type Roster = Agent[] | null;\nexport { type Roster as Agents };", output: null, errors: [{ messageId: "nullable", line: 1 }] },
    { name: "in a .tsx file", filename: "file.tsx", code: "export type Title = string | null;", output: null, errors: [{ messageId: "nullable" }] },
  ],
});
