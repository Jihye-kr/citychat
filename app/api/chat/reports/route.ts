import { NextRequest, NextResponse } from "next/server";
import { SbReportRepository } from "@/backend/infrastructure/repositories/SbReportRepository";
import { getRequestUserId } from "@/utils/auth/getRequestUserId";
import { isPositiveInt } from "@/utils/isPositiveInt";
import { createClient } from "@/utils/supabase/server";

export async function POST(request: NextRequest) {
  const userId = await getRequestUserId(request);
  if (userId === null) {
    return NextResponse.json(
      { error: "로그인이 필요합니다." },
      { status: 401 }
    );
  }

  const body = await request.json().catch(() => null);
  if (!isPositiveInt(body?.chatId)) {
    return NextResponse.json(
      { error: "chatId가 올바르지 않습니다." },
      { status: 400 }
    );
  }

  try {
    const repository = new SbReportRepository(await createClient());
    if (!(await repository.report(body.chatId, userId))) {
      return NextResponse.json(
        { error: "신고할 수 없는 글입니다." },
        { status: 404 }
      );
    }
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("신고 접수 실패:", error);
    return NextResponse.json(
      { error: "신고하지 못했습니다." },
      { status: 500 }
    );
  }
}
