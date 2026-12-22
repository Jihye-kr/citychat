import { SupabaseClient } from "@supabase/supabase-js";
import type { HiddenUser } from "@/backend/domain/entities/HiddenUser";
import { HiddenUserRepository } from "@/backend/domain/repositories/HiddenUserRepository";

const FOREIGN_KEY_VIOLATION = "23503";

interface HiddenUserRow {
  hidden_user_id: number;
  users: { nickname: string | null };
}

export class SbHiddenUserRepository implements HiddenUserRepository {
  constructor(private supabase: SupabaseClient) {}

  async getHiddenUsers(userId: number): Promise<HiddenUser[]> {
    const { data, error } = await this.supabase
      .from("hidden_users")
      // users로 가는 외래 키가 둘이라 어느 쪽인지 적어야 한다.
      .select("hidden_user_id, users!hidden_users_hidden_user_id_fkey(nickname)")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .returns<HiddenUserRow[]>();
    if (error) throw error;
    return data.map((row) => ({
      id: row.hidden_user_id,
      nickname: row.users.nickname,
    }));
  }

  async hide(userId: number, hiddenUserId: number): Promise<boolean> {
    const { error } = await this.supabase
      .from("hidden_users")
      .upsert(
        { user_id: userId, hidden_user_id: hiddenUserId },
        { onConflict: "user_id,hidden_user_id", ignoreDuplicates: true }
      );
    if (error?.code === FOREIGN_KEY_VIOLATION) return false;
    if (error) throw error;
    return true;
  }

  async show(userId: number, hiddenUserId: number): Promise<void> {
    const { error } = await this.supabase
      .from("hidden_users")
      .delete()
      .eq("user_id", userId)
      .eq("hidden_user_id", hiddenUserId);
    if (error) throw error;
  }
}
