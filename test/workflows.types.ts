export type Trigger = { types?: string[]; branches?: string[] };

export type Step = { run?: string; uses?: string; with?: { identity?: string } };

export type Concurrency = { group?: string; "cancel-in-progress"?: boolean };

export type Job = { needs?: string[]; if?: string; permissions?: Record<string, string>; concurrency?: Concurrency; steps?: Step[] };

export type Workflow = { on?: Record<string, Trigger | null>; jobs?: Record<string, Job> };

export type Policy = { subject_pattern: string; claim_pattern: Record<string, string>; permissions: Record<string, string> };

export type Claims = { sub: string; job_workflow_ref: string; event_name: string };

/** What a test changes in a `pull_request` event. */
export interface PullRequestOverrides {
  action?: string;
  draft?: boolean;
  head?: string;
  labelName?: string;
  baseChanged?: boolean;
}

/** What a test changes in a `pull_request_review` event. */
export interface ReviewOverrides {
  state?: string;
  base?: string;
  head?: string;
  draft?: boolean;
}

/** A workflow file before its shape is known. */
export interface ParsedWorkflow {
  on?: unknown;
}
