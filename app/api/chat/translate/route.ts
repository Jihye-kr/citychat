import { NextRequest, NextResponse } from "next/server";
import { TranslateChatUseCase } from "@/backend/application/translations/usecases/TranslateChatUseCase";
import { SbTranslationRepository } from "@/backend/infrastructure/repositories/SbTranslationRepository";
import { SbGuestTranslationRepository } from "@/backend/infrastructure/repositories/SbGuestTranslationRepository";
import { googleTranslate } from "@/backend/infrastructure/translators/googleTranslate";
import { TARGET_LANGS } from "@/config/translation";
import { getRequestUserId } from "@/utils/auth/getRequestUser";
import { isDemoGuest } from "@/utils/demo/isDemoGuest";
import { createClient } from "@/utils/supabase/server";

// 글 번호만 받고 원문은 DB에서 읽는다. 채팅과 상관없는 글을 번역하는 데 쓰지 못하게 한다.
export async function POST(req: NextRequest) {
  const userId = await getRequestUserId(req);
  if (userId === null) {
    return NextResponse.json(
      { error: "로그인이 필요합니다." },
      { status: 401 }
    );
  }

  const body = await req.json().catch(() => null);
  const chatId = body?.chatId;
  const targetLang = TARGET_LANGS.find((lang) => lang === body?.targetLang);
  if (!Number.isSafeInteger(chatId) || chatId <= 0 || !targetLang) {
    return NextResponse.json(
      { error: "chatId나 targetLang이 올바르지 않습니다." },
      { status: 400 }
    );
  }

  try {
    const useCase = new TranslateChatUseCase(
      isDemoGuest(req.headers)
        ? new SbGuestTranslationRepository(await createClient())
        : new SbTranslationRepository(await createClient()),
      googleTranslate
    );
    const result = await useCase.execute(userId, chatId, targetLang);

    if (result.status === "not-found") {
      return NextResponse.json({ error: "없는 글입니다." }, { status: 404 });
    }
    if (result.status === "limit-reached") {
      return NextResponse.json(
        { error: "오늘 번역 횟수를 모두 썼습니다." },
        { status: 429 }
      );
    }
    return NextResponse.json({ translatedText: result.translatedText });
  } catch (error) {
    console.error("번역 실패:", error);
    return NextResponse.json(
      { error: "번역하지 못했습니다." },
      { status: 502 }
    );
  }
}
