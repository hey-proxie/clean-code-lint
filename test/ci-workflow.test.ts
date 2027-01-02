/** The two things of HEY-680 that `workflow-check` cannot say of itself: that CI runs it, and that the release run can still start. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parse } from "yaml";

import { workflowText } from "./workflows.support.ts";
import type { Job, Workflow } from "./workflows.types.ts";

/** The job `name` of the workflow `file`, which must have it. */
function jobOf(file: string, name: string): Job {
  const workflow = parse(workflowText(file)) as Workflow;
  return workflow.jobs?.[name] ?? assert.fail(`${file} has no job ${name}`);
}

describe("every job has a time limit, and CI holds it", () => {
  it("runs workflow-check, at a named version, in a job that gate needs and a draft does not skip", () => {
    const repository = jobOf("ci.yml", "repository");
    const commands = (repository.steps ?? []).map((step) => step.run ?? "");
    assert.ok(commands.some((command) => /--package @hey-proxie\/toolchain@\d+\.\d+\.\d+ workflow-check$/.test(command)), "a job with no limit would then pass CI");
    assert.equal(repository.if, undefined, "a skipped job checks nothing");
    assert.ok(jobOf("ci.yml", "gate").needs?.includes("repository"), "gate is the one required check");
  });
});

describe("the release run can still start", () => {
  it("grants the called workflow the attestations its attest job asks for", () => {
    assert.equal(jobOf("release.yml", "release").permissions?.attestations, "write", "GitHub refuses to start a run whose caller grants less than a called job asks for");
  });
});
