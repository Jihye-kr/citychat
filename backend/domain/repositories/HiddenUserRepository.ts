import type { HiddenUser } from "@/backend/domain/entities/HiddenUser";

export interface HiddenUserRepository {
  getHiddenUsers(userId: number): Promise<HiddenUser[]>;
  /** 없는 사람이면 false */
  hide(userId: number, hiddenUserId: number): Promise<boolean>;
  show(userId: number, hiddenUserId: number): Promise<void>;
}
