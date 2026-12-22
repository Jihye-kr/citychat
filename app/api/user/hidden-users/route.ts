import { NextRequest, NextResponse } from "next/server";
import { SbHiddenUserRepository } from "@/backend/infrastructure/repositories/SbHiddenUserRepository";
import { getRequestUserId } from "@/utils/auth/getRequestUserId";
import { isPositiveInt } from "@/utils/isPositiveInt";
import { createClient } from "@/utils/supabase/server";

type UserHandler = (
  repository: SbHiddenUserRepository,
  userId: number
) => Promise<NextResponse>;

async function asUser(
  request: NextRequest,
  handle: UserHandler
): Promise<NextResponse> {
  const userId = await getRequestUserId(request);
  if (userId === null) {
    return NextResponse.json(
      { error: "로그인이 필요합니다." },
      { status: 401 }
    );
  }
  try {
    return await handle(new SbHiddenUserRepository(await createClient()), userId);
  } catch (error) {
    console.error("숨긴 사람 처리 실패:", error);
    return NextResponse.json(
      { error: "숨긴 사람을 처리하지 못했습니다." },
      { status: 500 }
    );
  }
}

const invalidUser = () =>
  NextResponse.json({ error: "userId가 올바르지 않습니다." }, { status: 400 });

export async function GET(request: NextRequest) {
  return asUser(request, async (repository, userId) =>
    NextResponse.json(await repository.getHiddenUsers(userId))
  );
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  return asUser(request, async (repository, userId) => {
    const hiddenUserId = body?.userId;
    if (!isPositiveInt(hiddenUserId) || hiddenUserId === userId) {
      return invalidUser();
    }
    if (!(await repository.hide(userId, hiddenUserId))) {
      return NextResponse.json(
        { error: "없는 사람입니다." },
        { status: 404 }
      );
    }
    return new NextResponse(null, { status: 204 });
  });
}

export async function DELETE(request: NextRequest) {
  return asUser(request, async (repository, userId) => {
    const hiddenUserId = Number(request.nextUrl.searchParams.get("userId"));
    if (!isPositiveInt(hiddenUserId)) return invalidUser();
    await repository.show(userId, hiddenUserId);
    return new NextResponse(null, { status: 204 });
  });
}
