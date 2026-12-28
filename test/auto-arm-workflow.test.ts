/** `auto-arm.yml` runs each of its jobs on the events it should and on no other, and mints only as the auto-arm identity (A11-536). */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parse } from "yaml";

import { AUTO_ARM, evaluate,pullRequestEvent, pushEvent, SELF, TARGET, workflowText } from "./workflows.support.ts";
import type { Job, ReviewOverrides, Workflow } from "./workflows.types.ts";

const MINTING_JOBS = ["arm", "arm-approved"];

const autoArm = parse(workflowText(AUTO_ARM)) as Workflow;

const jobOf = (name: string): Job => autoArm.jobs?.[name] ?? assert.fail(`${AUTO_ARM} has no job ${name}`);

const reviewEvent = (over: ReviewOverrides = {}) => ({
  event_name: "pull_request_review",
  repository: SELF,
  event: {
    action: "submitted",
    review: { state: over.state ?? "approved" },
    pull_request: { draft: over.draft ?? false, base: { ref: over.base ?? "main" }, head: { repo: { full_name: over.head ?? SELF } }, number: 20 },
  },
});

const dispatchEvent = (pr: string | null, ref = "refs/heads/main") => ({ event_name: "workflow_dispatch", repository: SELF, ref, event: { inputs: pr === null ? {} : { pr } } });

const doesRun = (job: string, github: Record<string, unknown>): boolean => evaluate(jobOf(job).if ?? assert.fail(`${job} has no if:`), github);

/** Asserts that the job `name` mints for the auto-arm identity with a pinned action, holding `id-token` and no other write. */
function assertMintsAsAutoArm(name: string): void {
  const job = jobOf(name);
  const mint = (job.steps ?? []).find((step) => step.uses?.startsWith("octo-sts/action@")) ?? assert.fail(`${name} must mint with octo-sts/action`);
  assert.equal(mint.with?.identity, "auto-arm", name);
  assert.match(mint.uses ?? "", /^octo-sts\/action@[0-9a-f]{40}$/, `${name}: pin the commit, not the movable tag`);
  const grant = job.permissions ?? assert.fail(`${name} has no permissions`);
  assert.equal(grant["id-token"], "write", name);
  assert.deepEqual(Object.keys(grant).filter((permission) => permission !== "id-token" && grant[permission] !== "read"), [], `${name}: the writes come from the minted token`);
}

describe("auto-arm.yml arms through main's copy (A11-536)", () => {
  it("no longer triggers on pull_request_target; its pull_request trigger is for relay and carries the base filter, and push and dispatch stay", () => {
    const on = autoArm.on ?? {};
    assert.ok(!Object.hasOwn(on, TARGET), "GitHub never starts pull_request_target on a public repository");
    assert.deepEqual(on.pull_request?.branches, ["main"]);
    assert.deepEqual(on.pull_request?.types, ["opened", "ready_for_review", "reopened", "synchronize", "edited", "unlabeled"]);
    assert.deepEqual(on.pull_request_review?.types, ["submitted"]);
    assert.ok("push" in on && "workflow_dispatch" in on, "push (the sweep) and workflow_dispatch (arm-approved, and the sweep's manual kick) stay");
  });

  it("never runs a minting job on a pull-request event or a review, which run the branch's copy of the file", () => {
    const branchsCopy = [pullRequestEvent(), pullRequestEvent({ action: "synchronize" }), pullRequestEvent({ draft: true }), reviewEvent(), reviewEvent({ state: "commented" })];
    for (const name of MINTING_JOBS) {
      for (const event of branchsCopy) assert.equal(doesRun(name, event), false, `${name} must not run on ${event.event_name}: that is the branch's copy`);
    }
  });

  it("runs arm (the sweep) on a push to main and on a dispatch that names no pull request, and on nothing else", () => {
    assert.equal(doesRun("arm", pushEvent()), true);
    assert.equal(doesRun("arm", dispatchEvent("")), true, "a dispatch with an empty pr input is the manual kick");
    assert.equal(doesRun("arm", dispatchEvent(null)), true, "and so is one with no input at all");
    assert.equal(doesRun("arm", dispatchEvent("20")), false, "a dispatch that names a pull request is arm-approved's");
    assert.equal(doesRun("arm", pullRequestEvent()), false, "the sweep mints, and a pull request's event is the branch's copy");
    assert.equal(doesRun("arm", reviewEvent()), false);
  });

  it("runs arm-approved only as a dispatch on main that names a pull request", () => {
    assert.equal(doesRun("arm-approved", dispatchEvent("20")), true);
    assert.equal(doesRun("arm-approved", dispatchEvent("")), false, "a dispatch that names no pull request is the sweep's");
    assert.equal(doesRun("arm-approved", dispatchEvent("20", "refs/heads/agent/x")), false, "the policy pins main, and the job must say so before it fails a mint");
    assert.equal(doesRun("arm-approved", pushEvent()), false);
  });

  it("relays an approving review and a ready pull request, and nothing for a draft, a fork, or an edit that is not a base change", () => {
    const yes = [
      ["an approving review", reviewEvent()],
      ["an approving review of a draft", reviewEvent({ draft: true })],
      ["opened", pullRequestEvent()],
      ["ready_for_review", pullRequestEvent({ action: "ready_for_review" })],
      ["reopened", pullRequestEvent({ action: "reopened" })],
      ["synchronize", pullRequestEvent({ action: "synchronize" })],
      ["edited with a base change", pullRequestEvent({ action: "edited", baseChanged: true })],
      ["unlabeled for a hold: label", pullRequestEvent({ action: "unlabeled", labelName: "hold:ceo" })],
    ] as const;
    for (const [label, event] of yes) assert.equal(doesRun("relay", event), true, `relay must run on ${label}`);
    const no = [
      ["a CHANGES_REQUESTED review", reviewEvent({ state: "changes_requested" })],
      ["a COMMENTED review", reviewEvent({ state: "commented" })],
      ["an approving review of a pull request whose base is not main", reviewEvent({ base: "agent/x" })],
      ["an approving review of a fork's head", reviewEvent({ head: "someone/clean-code-lint" })],
      ["a draft", pullRequestEvent({ draft: true })],
      ["a fork's pull request", pullRequestEvent({ head: "someone/clean-code-lint" })],
      ["edited without a base change (a retitle)", pullRequestEvent({ action: "edited" })],
      ["unlabeled for a label that is not a hold", pullRequestEvent({ action: "unlabeled", labelName: "bug" })],
      ["a push", pushEvent()],
      ["a workflow_dispatch", dispatchEvent("20")],
    ] as const;
    for (const [label, event] of no) assert.equal(doesRun("relay", event), false, `relay must NOT run on ${label}`);
  });

  it("holds relay to one concurrency group per pull request, newest wins, and mints nothing", () => {
    const relay = jobOf("relay");
    assert.equal(relay.concurrency?.group, "auto-arm-relay-${{ github.event.pull_request.number }}");
    assert.equal(relay.concurrency?.["cancel-in-progress"], true);
    assert.deepEqual(relay.permissions, { actions: "write" }, "relay runs the branch's copy of the file: no id-token, and no write beyond dispatching");
    assert.ok((relay.steps ?? []).every((step) => !step.uses?.startsWith("octo-sts/action@")), "relay must not mint: it runs on the branch's merge ref");
    const handOff = (relay.steps ?? []).map((step) => step.run ?? "").join("\n");
    assert.match(handOff, /gh workflow run auto-arm\.yml .*--ref main/, "the hand-off must name main's copy");
  });

  it("mints in each minting job for the auto-arm identity with a pinned action, holding id-token and no other write", () => {
    for (const name of MINTING_JOBS) assertMintsAsAutoArm(name);
  });
});
