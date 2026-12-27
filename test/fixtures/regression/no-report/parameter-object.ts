import type { Options } from "./shapes.types.ts";

export function sum({ a, b }: Options): number {
  return a + b;
}

export function maximum(options: Options): number {
  return options.limits.max;
}
