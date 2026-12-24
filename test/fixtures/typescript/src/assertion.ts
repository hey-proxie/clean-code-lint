import type { User } from "./user.types";

export function toUser(data: unknown): User {
  const user = data as User;
  return user;
}
