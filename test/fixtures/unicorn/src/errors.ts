export function refuse(): never {
  throw new Error();
}

export class RefusalError extends Error {}
