/**
 * The shape of `.github/workflows/auto-arm.yml` and its Octo STS policy, and the guard that no workflow here rides `pull_request_target` (A11-536).
 *
 * Since 2026-12-04 18:29Z GitHub refuses to start `pull_request_target` on a public repository unless an Actions policy allows it
 * (https://gh.io/securely-using-pull_request_target): every run ends `startup_failure` with no job. The chairman left that default on (2026-12-05), so
 * `auto-arm.yml` follows a11ign/agent-org#2162: a pull-request event runs the BRANCH'S copy of the file and so reaches only `relay`, which mints nothing and
 * dispatches `main`'s copy; the jobs that mint run on `push` and `workflow_dispatch` on `main`, and the Octo STS policy admits only those.
 */
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { describe, it } from "node:test";

import { parse } from "yaml";

import { compareCodeUnits } from "../src/lib/code-unit-order.ts";
import { AUTO_ARM, evaluate,policy, pullRequestEvent, pushEvent, SELF, TARGET, WORKFLOWS, workflowText } from "./workflows.support.ts";
import type { Claims, ParsedWorkflow, Policy } from "./workflows.types.ts";

const REPOSITORY_SUB = "repo:hey-proxie@365637711/clean-code-lint@1448235545";

const ARM_WORKFLOW = `${SELF}/.github/workflows/${AUTO_ARM}`;

/** A floor, not a count: an `offenders` list of `[]` over an empty or wrong directory would pass for the wrong reason. */
const MIN_WORKFLOWS = 4;

const workflowNames = readdirSync(WORKFLOWS).filter((name) => /\.ya?ml$/.test(name)).toSorted(compareCodeUnits);

/** Octo STS matches every pattern against the WHOLE claim (v0.11.2): a policy mints only when the subject and every claim it names match. `pattern` is a policy's regular expression and `value` the claim it is matched against. */
const isFullMatch = (pattern: string, value: string): boolean => new RegExp(`^(?:${pattern})$`).test(value);

const doesMintFor = (candidate: Policy, claims: Claims): boolean =>
  isFullMatch(candidate.subject_pattern, claims.sub) && Object.entries(candidate.claim_pattern).every(([claim, pattern]) => isFullMatch(pattern, claims[claim as keyof Claims] ?? ""));

const doesMint = (claims: Claims): boolean => doesMintFor(policy, claims);

const doesDeclareTarget = (text: string): boolean => triggersOf(text).includes(TARGET);

/** The trigger names a workflow's `on` declares in `text`, whichever of the three forms GitHub accepts it in. A file that does not parse throws: it is never "no triggers". */
function triggersOf(text: string): string[] {
  const on = (parse(text) as ParsedWorkflow | null)?.on;
  if (typeof on === "string") return [on];
  if (Array.isArray(on)) return on.map(String);
  if (on !== null && typeof on === "object") return Object.keys(on);
  return [];
}

describe("the evaluator and the matchers the other tests rely on can say both yes and no", () => {
  it("evaluates an Actions expression, reading null coercion as Actions does", () => {
    assert.equal(evaluate("github.event_name == 'push' || github.event.inputs.pr == ''", pushEvent()), true);
    assert.equal(evaluate("github.event_name == 'x' && github.event.inputs.pr == ''", pushEvent()), false);
    assert.equal(evaluate("github.event.inputs.pr == ''", pullRequestEvent()), true, "an absent input is null, which equals ''");
    assert.equal(evaluate("github.event.changes.base != null", pullRequestEvent()), false);
    assert.equal(evaluate("github.event.changes.base != null", pullRequestEvent({ baseChanged: true })), true);
    assert.equal(evaluate("startsWith(github.event.label.name, 'hold:')", pullRequestEvent({ labelName: "hold:ceo" })), true);
    assert.equal(evaluate("startsWith(github.event.label.name, 'hold:')", pullRequestEvent({ labelName: "bug" })), false);
  });

  it("matches a policy: one widened to any subject mints for what the real one refuses", () => {
    const claims = { sub: "repo:evil@1/evil@2:pull_request", job_workflow_ref: `${ARM_WORKFLOW}@refs/heads/main`, event_name: "push" };
    assert.ok(doesMintFor({ ...policy, subject_pattern: ".*" }, claims), "the matcher must be able to say yes");
    assert.ok(!doesMint(claims), "and the real policy says no");
  });

  it("sees the trigger in each of the three forms GitHub accepts, and not in a comment, a string or an expression", () => {
    assert.ok(doesDeclareTarget("on:\n  pull_request_target:\n    types: [opened]\njobs: {}\n"), "the map form");
    assert.ok(doesDeclareTarget("on: [push, pull_request_target]\njobs: {}\n"), "the list form");
    assert.ok(doesDeclareTarget("on: pull_request_target\njobs: {}\n"), "the string form");
    assert.ok(!doesDeclareTarget("# pull_request_target: gone\non:\n  pull_request:\njobs:\n  a:\n    if: github.event_name != 'pull_request_target'\n    steps:\n      - run: echo pull_request_target\n"), "a comment, an `if:` and a string are mentions");
    assert.ok(!doesDeclareTarget("on:\n  workflow_run:\n    workflows: [pull_request_target]\njobs: {}\n"), "a value under another trigger is not a trigger");
  });
});

describe("auto-arm.sts.yaml admits only main's copy (A11-536)", () => {
  it("admits push and workflow_dispatch on main, and refuses pull_request_target, the branch's copy and every other workflow", () => {
    assert.deepEqual(policy.permissions, { pull_requests: "write", contents: "write", workflows: "write" });
    assert.deepEqual(Object.keys(policy.claim_pattern).toSorted(compareCodeUnits), ["event_name", "job_workflow_ref"], "a deleted claim is a widened policy");
    assert.equal(policy.claim_pattern.event_name, "push|workflow_dispatch");
    assert.equal(policy.subject_pattern, `${REPOSITORY_SUB}:ref:refs/heads/main`, "the subject is main's own, with no pull_request alternative");
    const sub = (tail: string) => `${REPOSITORY_SUB}:${tail}`;
    const mainsCopy = { sub: sub("ref:refs/heads/main"), job_workflow_ref: `${ARM_WORKFLOW}@refs/heads/main` };
    for (const event_name of ["push", "workflow_dispatch"]) assert.ok(doesMint({ ...mainsCopy, event_name }), `${event_name} on main must mint`);
    const refusedClaims: [string, Claims][] = [
      ["pull_request_target, main's copy (no longer admitted)", { sub: sub("pull_request"), job_workflow_ref: `${ARM_WORKFLOW}@refs/heads/main`, event_name: TARGET }],
      ["pull_request_target presenting main's ref", { ...mainsCopy, event_name: TARGET }],
      ["pull_request, the branch's copy", { sub: sub("pull_request"), job_workflow_ref: `${ARM_WORKFLOW}@refs/pull/12/merge`, event_name: "pull_request" }],
      ["pull_request_review, the branch's copy", { sub: sub("pull_request"), job_workflow_ref: `${ARM_WORKFLOW}@refs/pull/12/merge`, event_name: "pull_request_review" }],
      ["main's subject and workflow file, but the file as a pull request's merge ref has it (the claim alone refuses it)", { ...mainsCopy, job_workflow_ref: `${ARM_WORKFLOW}@refs/pull/12/merge`, event_name: "workflow_dispatch" }],
      ["a dispatch on another branch", { sub: sub("ref:refs/heads/agent/x"), job_workflow_ref: `${ARM_WORKFLOW}@refs/heads/agent/x`, event_name: "workflow_dispatch" }],
      ["another workflow of this repository", { sub: mainsCopy.sub, job_workflow_ref: `${SELF}/.github/workflows/ci.yml@refs/heads/main`, event_name: "push" }],
      ["main's copy on a schedule", { ...mainsCopy, event_name: "schedule" }],
      ["main's copy on a workflow_run", { ...mainsCopy, event_name: "workflow_run" }],
      ["another repository's id", { ...mainsCopy, sub: "repo:hey-proxie@365637711/other@1:ref:refs/heads/main", event_name: "push" }],
      ["a workflow file whose dot is any character (the dots are escaped)", { ...mainsCopy, job_workflow_ref: `${SELF}/xgithub/workflows/auto-arm.yml@refs/heads/main`, event_name: "push" }],
    ];
    for (const [label, claims] of refusedClaims) assert.ok(!doesMint(claims), `${label} must NOT mint`);
  });
});

describe("no workflow rides pull_request_target (A11-536)", () => {
  it("is refused in the pull request that adds it: every workflow's parsed `on` is read, and the directory is the repository's own and not an empty one", () => {
    assert.ok(workflowNames.length >= MIN_WORKFLOWS && workflowNames.includes(AUTO_ARM), `expected the repository's workflows, read ${workflowNames.join(", ")}`);
    const offenders = workflowNames.filter((name) => doesDeclareTarget(workflowText(name)));
    assert.deepEqual(offenders, [], `GitHub never starts pull_request_target on a public repository, so these never run: ${offenders.join(", ")}. Relay it through \`pull_request\` and a dispatch of main's copy (auto-arm.yml), or use workflow_run of ci.`);
  });
});
