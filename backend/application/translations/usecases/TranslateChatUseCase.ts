import { TranslationRepository } from "@/backend/domain/repositories/TranslationRepository";
import { DAILY_TRANSLATION_LIMIT, type TargetLang } from "@/config/translation";

type Translate = (text: string, targetLang: TargetLang) => Promise<string>;

type TranslateChatResult =
  | { status: "ok"; translatedText: string }
  | { status: "not-found" }
  | { status: "limit-reached" };

export class TranslateChatUseCase {
  constructor(
    private repository: TranslationRepository,
    private translate: Translate
  ) {}

  async execute(
    userId: number,
    chatId: number,
    targetLang: TargetLang
  ): Promise<TranslateChatResult> {
    // 가려진 글은 저장된 번역도 보여주지 않으므로 글부터 확인한다.
    const content = await this.repository.findChatContent(chatId);
    if (content === null) return { status: "not-found" };

    const saved = await this.repository.findSaved(chatId, targetLang);
    if (saved !== null) return { status: "ok", translatedText: saved };

    const usedOn = await this.repository.useQuota(
      userId,
      DAILY_TRANSLATION_LIMIT
    );
    if (usedOn === null) return { status: "limit-reached" };

    let translatedText: string;
    try {
      translatedText = await this.translate(content, targetLang);
    } catch (error) {
      await this.repository.refundQuota(userId, usedOn);
      throw error;
    }

    try {
      await this.repository.save(chatId, targetLang, translatedText);
    } catch (error) {
      // 이미 번역했으므로 저장에 실패해도 결과는 보여준다.
      console.error("번역을 저장하지 못했습니다:", error);
    }
    return { status: "ok", translatedText };
  }
}
