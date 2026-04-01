import type { UserRole } from "@/types";

export type SessionUser = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
};
