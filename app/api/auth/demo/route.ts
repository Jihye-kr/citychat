import { NextResponse } from "next/server";
import { SbUserRepository } from "@/backend/infrastructure/repositories/SbUserRepository";
import { HOURLY_GUEST_LIMIT } from "@/config/demo";
import { setAuthCookies } from "@/utils/auth/authCookies";
import {
  generateAccessToken,
  generateRefreshToken,
} from "@/utils/auth/tokenUtils";
import { createClient } from "@/utils/supabase/server";

// 비밀번호 없이 새 테스트 유저로 로그인한다. 시연용 톡방만 읽고 쓸 수 있다.
export async function POST() {
  try {
    const supabase = await createClient();
    // 하루가 지난 테스트 유저의 글을 지운다. 실패해도 들어오는 데는 문제가 없다.
    const { error: cleanError } = await supabase.rpc("clean_demo");
    if (cleanError) console.error("시연용 글 정리 실패:", cleanError);

    const users = new SbUserRepository(supabase);
    const guest = await users.createDemoGuest(HOURLY_GUEST_LIMIT);
    if (!guest) {
      return NextResponse.json(
        { error: "지금은 둘러보는 사람이 많아요. 잠시 뒤 다시 눌러 주세요." },
        { status: 429 }
      );
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _, ...user } = guest;
    await setAuthCookies(
      generateAccessToken({ userInfo: user }),
      generateRefreshToken({ id: user.id })
    );
    return NextResponse.json({ user });
  } catch (error) {
    console.error("테스트 유저 로그인 실패:", error);
    return NextResponse.json(
      { error: "들어가지 못했어요. 잠시 뒤 다시 눌러 주세요." },
      { status: 500 }
    );
  }
}
