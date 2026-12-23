import { SigninUsecase } from "@/backend/application/auth/usecases/SigninUsecase";
import { SbUserRepository } from "@/backend/infrastructure/repositories/SbUserRepository";
import { createClient } from "@/utils/supabase/server";
import { setAuthCookies } from "@/utils/auth/authCookies";
import { NextRequest, NextResponse } from "next/server";


export async function POST(request: NextRequest) {
  try {
    const { userId, password } = await request.json();

    // id 또는 password가 비어있는지 확인
    if (!userId || !password) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "ID와 비밀번호를 필수로 입력하세요.",
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const supabase = await createClient();
    const userRepository = new SbUserRepository(supabase);
    const signinUsecase = new SigninUsecase(userRepository);

    const result = await signinUsecase.execute({ userId, password });

    if (!result.success) {
      return NextResponse.json(
        { error: result.message || "Sign in Failed" },
        { status: 401 }
      );
    }

    // 로그인 성공 시 쿠키에 access token 저장
    if (result.accessToken && result.refreshToken) {
      await setAuthCookies(result.accessToken, result.refreshToken);
    }

    return NextResponse.json({
      user: result.user,
      message: result.message || "Sign in Successful",
    });
  } catch (error: unknown) {
    console.error("Signin error:", error);
    return NextResponse.json({ error: "Sign in Failed" }, { status: 500 });
  }
}
