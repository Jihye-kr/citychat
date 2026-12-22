import type { TargetLang } from "@/config/translation";

export interface TranslationRepository {
  /** 글이 없거나 운영자가 가렸으면 null */
  findChatContent(chatId: number): Promise<string | null>;
  findSaved(chatId: number, targetLang: TargetLang): Promise<string | null>;
  save(
    chatId: number,
    targetLang: TargetLang,
    translatedText: string
  ): Promise<void>;
  /** 한 번 쓰고 쓴 날짜를 돌려준다. 오늘 한도를 다 썼으면 null */
  useQuota(userId: number, dailyLimit: number): Promise<string | null>;
  refundQuota(userId: number, usedOn: string): Promise<void>;
}
