import { NextRequest, NextResponse } from "next/server";
import { AddHourlyDemoChatsUseCase } from "@/backend/application/demo/usecases/AddHourlyDemoChatsUseCase";
import { getSeoulCityFacts } from "@/backend/infrastructure/demo/seoulCityData";
import { writeDemoChats } from "@/backend/infrastructure/demo/writeDemoChats";
import { SbDemoRepository } from "@/backend/infrastructure/repositories/SbDemoRepository";
import { createClient } from "@/utils/supabase/server";

export const maxDuration = 60;

// vercel.json의 일정이 매시간 부른다. 주소는 공개되어 있으므로 CRON_SECRET이 맞을 때만 실행한다.
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await new AddHourlyDemoChatsUseCase(
      new SbDemoRepository(await createClient()),
      getSeoulCityFacts,
      writeDemoChats
    ).execute(new Date());
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    // 동네마다 까닭이 다를 수 있어 하나씩 남긴다.
    const reasons = error instanceof AggregateError ? error.errors : [error];
    reasons.forEach((reason) => console.error("시연용 대화 추가 실패:", reason));
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
