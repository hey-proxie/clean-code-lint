import type { User } from "./user.types";

export function sameUser(a: User, b: User): boolean {
  return a.id === b.id;
}
