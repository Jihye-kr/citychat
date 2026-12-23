import { SupabaseClient } from "@supabase/supabase-js";
import { TranslationRepository } from "@/backend/domain/repositories/TranslationRepository";
import type { TargetLang } from "@/config/translation";

export class SbTranslationRepository implements TranslationRepository {
  constructor(protected supabase: SupabaseClient) {}

  async findChatContent(chatId: number): Promise<string | null> {
    const { data, error } = await this.supabase
      .from("chats")
      .select("content")
      .eq("id", chatId)
      .eq("deleted_flag", false)
      .maybeSingle();
    if (error) throw error;
    return data?.content ?? null;
  }

  async findSaved(
    chatId: number,
    targetLang: TargetLang
  ): Promise<string | null> {
    const { data, error } = await this.supabase
      .from("chat_translations")
      .select("translated_text")
      .eq("chat_id", chatId)
      .eq("target_lang", targetLang)
      .maybeSingle();
    if (error) throw error;
    return data?.translated_text ?? null;
  }

  async save(
    chatId: number,
    targetLang: TargetLang,
    translatedText: string
  ): Promise<void> {
    // 두 사람이 동시에 번역하면 먼저 저장한 것을 남긴다.
    const { error } = await this.supabase.from("chat_translations").upsert(
      {
        chat_id: chatId,
        target_lang: targetLang,
        translated_text: translatedText,
      },
      { onConflict: "chat_id,target_lang", ignoreDuplicates: true }
    );
    if (error) throw error;
  }

  async useQuota(userId: number, dailyLimit: number): Promise<string | null> {
    const { data, error } = await this.supabase.rpc("use_translation_quota", {
      p_user_id: userId,
      p_daily_limit: dailyLimit,
    });
    if (error) throw error;
    return data;
  }

  async refundQuota(userId: number, usedOn: string): Promise<void> {
    const { error } = await this.supabase.rpc("refund_translation_quota", {
      p_user_id: userId,
      p_used_on: usedOn,
    });
    if (error) throw error;
  }
}
