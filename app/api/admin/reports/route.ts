import { NextRequest, NextResponse } from "next/server";
import { SbReportRepository } from "@/backend/infrastructure/repositories/SbReportRepository";
import { REPORT_STATUSES, REPORTED_CHATS_LIMIT } from "@/config/reports";
import { getRequestUserId } from "@/utils/auth/getRequestUserId";
import { isAdmin } from "@/utils/auth/isAdmin";
import { isPositiveInt } from "@/utils/isPositiveInt";
import { createClient } from "@/utils/supabase/server";

type AdminHandler = (
  repository: SbReportRepository,
  adminId: number
) => Promise<NextResponse>;

/** 운영자일 때만 handle을 부른다. */
async function asAdmin(
  request: NextRequest,
  handle: AdminHandler
): Promise<NextResponse> {
  const userId = await getRequestUserId(request);
  if (userId === null) {
    return NextResponse.json(
      { error: "로그인이 필요합니다." },
      { status: 401 }
    );
  }

  try {
    const supabase = await createClient();
    if (!(await isAdmin(supabase, userId))) {
      return NextResponse.json(
        { error: "운영자만 볼 수 있습니다." },
        { status: 403 }
      );
    }
    return await handle(new SbReportRepository(supabase), userId);
  } catch (error) {
    console.error("신고 처리 실패:", error);
    return NextResponse.json(
      { error: "신고를 처리하지 못했습니다." },
      { status: 500 }
    );
  }
}

// ?handled=true면 처리한 글, 아니면 확인할 글
export async function GET(request: NextRequest) {
  const isOpen = request.nextUrl.searchParams.get("handled") !== "true";
  return asAdmin(request, async (repository) =>
    NextResponse.json(
      await repository.getReportedChats(isOpen, REPORTED_CHATS_LIMIT)
    )
  );
}

export async function PATCH(request: NextRequest) {
  const body = await request.json().catch(() => null);
  return asAdmin(request, async (repository, adminId) => {
    const chatId = body?.chatId;
    const status = REPORT_STATUSES.find((value) => value === body?.status);
    if (!isPositiveInt(chatId) || !status) {
      return NextResponse.json(
        { error: "chatId나 status가 올바르지 않습니다." },
        { status: 400 }
      );
    }
    if (!(await repository.setStatus(chatId, adminId, status))) {
      return NextResponse.json(
        { error: "신고된 글이 아닙니다." },
        { status: 404 }
      );
    }
    return new NextResponse(null, { status: 204 });
  });
}
