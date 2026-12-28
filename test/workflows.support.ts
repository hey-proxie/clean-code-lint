/** What the tests of `workflows.test.ts` and `auto-arm-workflow.test.ts` share. */
import { readFileSync } from "node:fs";
import path from "node:path";

import { parse } from "yaml";

import { ROOT } from "./support.ts";
import type { Policy, PullRequestOverrides } from "./workflows.types.ts";

export const WORKFLOWS = path.join(ROOT, ".github", "workflows");

export const POLICY_FILE = path.join(ROOT, ".github", "chainguard", "auto-arm.sts.yaml");

export const AUTO_ARM = "auto-arm.yml";

export const TARGET = "pull_request_target";

export const SELF = "hey-proxie/clean-code-lint";

export const workflowText = (name: string): string => readFileSync(path.join(WORKFLOWS, name), "utf8");

export const policy = parse(readFileSync(POLICY_FILE, "utf8")) as Policy;

export const pullRequestEvent = (over: PullRequestOverrides = {}) => ({
  event_name: "pull_request",
  repository: SELF,
  event: {
    action: over.action ?? "opened",
    pull_request: { draft: over.draft ?? false, base: { ref: "main" }, head: { repo: { full_name: over.head ?? SELF } }, number: 20 },
    ...(over.labelName !== undefined && { label: { name: over.labelName } }),
    ...(over.baseChanged && { changes: { base: { ref: { from: "agent/x" } } } }),
  },
});

export const pushEvent = () => ({ event_name: "push", repository: SELF, ref: "refs/heads/main", event: {} });

export const coerce = (value: unknown) => (typeof value === "string" ? (value === "" ? 0 : Number(value)) : (value === null ? 0 : Number(value)));

export const isEqual = (a: unknown, b: unknown) => (typeof a === "string" && typeof b === "string" ? a.toLowerCase() === b.toLowerCase() : coerce(a) === coerce(b));

export const doesStartWith = (value: unknown, prefix: string) => typeof value === "string" && value.toLowerCase().startsWith(prefix.toLowerCase());

/**
 * Evaluates the one shape of Actions expression these `if:`s use: `github.<path>` operands, single-quoted strings, `null`/`false`, `==`, `!=`, `&&`, `||`,
 * parentheses and `startsWith`. A missing path is `null` and `==` coerces as Actions does (null, '' and false are all 0), which is why
 * `github.event.inputs.pr == ''` is true on an event that has no inputs. `expression` is the `if:` text and `github` the `github` context it reads.
 */
export function evaluate(expression: string, github: Record<string, unknown>): boolean {
  const operand = String.raw`(?:github(?:\.[A-Za-z_]+)+|'[^']*'|false|null)`;
  const pathOf = (name: string) => valueAtPath(name, github);
  const js = expression
    .replaceAll(/\s+/g, " ")
    .replace(new RegExp(`(${operand}) (==|!=) (${operand})`, "g"), (...match: string[]) => comparison(match[1], match[2], match[3]))
    .replaceAll(/github(?:\.[A-Za-z_]+)+/g, (name) => `path(${JSON.stringify(name)})`);
  return Boolean(new Function("path", "eq", "startsWith", `return (${js});`)(pathOf, isEqual, doesStartWith));
}

/** The value at the dotted `name` in `github`, or `null` where the path is missing. */
export function valueAtPath(name: string, github: Record<string, unknown>): unknown {
  let value: unknown = github;
  for (const key of name.split(".").slice(1)) value = (value as Record<string, unknown> | undefined)?.[key];
  return value ?? null;
}

/** Rewrites the comparison of `left` and `right` by the operator `op` (`==` or `!=`) into a call of `eq`, negated for `!=`. */
export const comparison = (left: string, op: string, right: string): string => `${op === "!=" ? "!" : ""}eq(${left}, ${right})`;
