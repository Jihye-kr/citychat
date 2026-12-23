import type { SupabaseClient } from "@supabase/supabase-js";
import type { DemoChat, DemoFact } from "@/backend/domain/entities/DemoChat";
import type { DemoRepository } from "@/backend/domain/repositories/DemoRepository";

const RECENT_COUNT = 30;

export class SbDemoRepository implements DemoRepository {
  constructor(private supabase: SupabaseClient) {}

  async hasRun(roomId: number, slot: Date): Promise<boolean> {
    const { data, error } = await this.supabase
      .from("demo_runs")
      .select("slot")
      .eq("chat_room_id", roomId)
      .eq("slot", slot.toISOString())
      .maybeSingle();
    if (error) throw error;
    return data !== null;
  }

  async getRecentContents(roomId: number): Promise<string[]> {
    const { data, error } = await this.supabase
      .from("chats")
      .select("content, users!inner(nickname, demo_role)")
      .eq("chat_room_id", roomId)
      .eq("users.demo_role", "persona")
      .order("sent_at", { ascending: false })
      .limit(RECENT_COUNT)
      .returns<{ content: string; users: { nickname: string } }[]>();
    if (error) throw error;
    return data
      .map(({ content, users }) => `${users.nickname}: ${content}`)
      .reverse();
  }

  async add(
    roomId: number,
    slot: Date,
    facts: DemoFact[],
    chats: DemoChat[]
  ): Promise<boolean> {
    const { data, error } = await this.supabase.rpc("add_demo_chats", {
      p_room_id: roomId,
      p_slot: slot.toISOString(),
      p_facts: facts,
      p_chats: chats,
    });
    if (error) throw error;
    return data;
  }

  async clean(): Promise<void> {
    const { error } = await this.supabase.rpc("clean_demo");
    if (error) throw error;
  }
}
