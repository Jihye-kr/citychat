import {
  GUEST_TRANSLATION_LIMIT,
  GUEST_TRANSLATION_TOTAL_LIMIT,
} from "@/config/demo";
import { SbTranslationRepository } from "./SbTranslationRepository";

/** 테스트 유저는 누구나 여러 번 될 수 있어, 전체가 나눠 쓰는 한도를 함께 지킨다. */
export class SbGuestTranslationRepository extends SbTranslationRepository {
  async useQuota(userId: number): Promise<string | null> {
    const { data, error } = await this.supabase.rpc(
      "use_demo_translation_quota",
      {
        p_user_id: userId,
        p_daily_limit: GUEST_TRANSLATION_LIMIT,
        p_total_limit: GUEST_TRANSLATION_TOTAL_LIMIT,
      }
    );
    if (error) throw error;
    return data;
  }
}
