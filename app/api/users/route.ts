/* eslint-disable @typescript-eslint/no-unused-vars */
import { createClient } from "@/utils/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { SignupRequestDto } from "@/backend/application/users/dtos/SignupRequestDto";
import { SignupUsecase } from "@/backend/application/users/usecases/SignupUsecase";
import { SbUserRepository } from "@/backend/infrastructure/repositories/SbUserRepository";

// POST /api/users
export async function POST(request: NextRequest) {
  try {
    const body: SignupRequestDto = await request.json();

    const supabase = await createClient();
    const userRepository = new SbUserRepository(supabase);
    const signupUsecase = new SignupUsecase(userRepository);

    const result = await signupUsecase.execute(body);

    return NextResponse.json(result, {
      status: result.success ? 201 : 400
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "서버 오류가 발생했습니다."
      },
      { status: 500 }
    );
  }
}
