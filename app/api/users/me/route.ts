import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { verifyAccessToken } from "@/utils/auth/tokenUtils";
import { UpdateUserUsecase } from "@/backend/application/users/usecases/UpdateUserUsecase";
import { SbUserRepository } from "@/backend/infrastructure/repositories/SbUserRepository";
import { UpdateUserRequestDto } from "@/backend/application/users/dtos/UpdateUserRequestDto";
import { DeleteUserUsecase } from "@/backend/application/users/usecases/DeleteUserUsecase";
import { AREAS } from "@/config/areas";
import { areaPassCookieName } from "@/utils/area/areaPass";
import { getRequestUserId } from "@/utils/auth/getRequestUser";
import { isDemoGuest } from "@/utils/demo/isDemoGuest";

// PATCH /api/users/me
export async function PATCH(request: NextRequest) {
  try {
    // Authorization 헤더에서 토큰 추출
    const authHeader = request.headers.get("Authorization");
    const token = authHeader?.replace("Bearer ", "");

    if (!token) {
      return NextResponse.json(
        { success: false, message: "인증 토큰이 필요합니다." },
        { status: 401 }
      );
    }

    // 토큰 검증
    const tokenResult = verifyAccessToken(token);
    if (!tokenResult.ok || !tokenResult.payload) {
      return NextResponse.json(
        { success: false, message: "유효하지 않은 토큰입니다." },
        { status: 401 }
      );
    }

    if (isDemoGuest(request.headers)) {
      return NextResponse.json(
        { success: false, message: "테스트 유저는 계정을 바꿀 수 없어요." },
        { status: 403 }
      );
    }

    // 요청 본문 파싱
    const body = await request.json();
    const { nickname, currentPassword, newPassword } = body;

    // 사용자 ID를 토큰에서 추출
    const userId = tokenResult.payload.userInfo.id;

    const updateRequest: UpdateUserRequestDto = {
      id: userId,
      nickname,
      currentPassword,
      newPassword
    };

    // UseCase 실행
    const supabase = await createClient();
    const userRepository = new SbUserRepository(supabase);
    const updateUserUsecase = new UpdateUserUsecase(userRepository);

    const result = await updateUserUsecase.execute(updateRequest);

    return NextResponse.json(result, {
      status: result.success ? 200 : 400
    });

  } catch (error) {
    console.error("PATCH /api/users/me error:", error);
    return NextResponse.json(
      { success: false, message: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

// DELETE /api/users/me — 회원 탈퇴
export async function DELETE(request: NextRequest) {
  try {
    const userId = await getRequestUserId(request);
    if (userId === null) {
      return NextResponse.json(
        { success: false, message: "로그인이 필요합니다." },
        { status: 401 }
      );
    }

    if (isDemoGuest(request.headers)) {
      return NextResponse.json(
        { success: false, message: "테스트 유저는 탈퇴하지 않아도 돼요." },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => null);
    if (typeof body?.password !== "string" || !body.password) {
      return NextResponse.json(
        { success: false, message: "비밀번호를 적어 주세요." },
        { status: 400 }
      );
    }

    const deleteUserUsecase = new DeleteUserUsecase(
      new SbUserRepository(await createClient())
    );
    const result = await deleteUserUsecase.execute(userId, body.password);

    if (result === "wrong-password") {
      return NextResponse.json(
        { success: false, message: "비밀번호가 맞지 않아요. 다시 확인해 주세요." },
        { status: 400 }
      );
    }
    if (result === "not-found") {
      return NextResponse.json(
        { success: false, message: "이미 탈퇴한 계정이에요." },
        { status: 404 }
      );
    }

    const response = NextResponse.json({ success: true });
    response.cookies.delete("access-token");
    response.cookies.delete("refresh-token");
    AREAS.forEach(({ roomId }) =>
      response.cookies.delete(areaPassCookieName(roomId))
    );
    return response;
  } catch (error) {
    console.error("DELETE /api/users/me error:", error);
    return NextResponse.json(
      { success: false, message: "탈퇴하지 못했어요. 잠시 뒤 다시 시도해 주세요." },
      { status: 500 }
    );
  }
}
