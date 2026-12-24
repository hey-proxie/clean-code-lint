import type { User } from "./user.types";

declare module "express" {
  interface Request {
    user: User;
  }
}
