export interface Limits {
  max: number;
}

export interface Options {
  a: number;
  b: number;
  limits: Limits;
}

export type Shape = { kind: "circle"; radius: number } | { kind: "square"; side: number };
