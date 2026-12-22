import { NextRequest, NextResponse } from "next/server";
import { SbChatLogRepository } from "@/backend/infrastructure/repositories/SbChatLogRepository";
import { GetRecentChatsUseCase } from "@/backend/application/chats/usecases/GetRecentChatUseCase";
import { createClient } from "@/utils/supabase/server";
import { getViewerRoomId } from "@/utils/demo/getViewerRoomId";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const roomId = searchParams.get("roomId");
  const days = searchParams.get("days");

  if (!roomId || !days) {
    return NextResponse.json(
      { error: "roomId and days are required" },
      { status: 400 }
    );
  }

  const chatRoomId = getViewerRoomId(req.headers, parseInt(roomId, 10));
  const dayCount = parseInt(days, 10);

  if (chatRoomId === null) {
    return NextResponse.json([]);
  }
  if (isNaN(chatRoomId) || isNaN(dayCount)) {
    return NextResponse.json(
      { error: "roomId and days must be numbers" },
      { status: 400 }
    );
  }

  try {
    const supabase = await createClient();
    const useCase = new GetRecentChatsUseCase(
      new SbChatLogRepository(supabase)
    );
    const messages = await useCase.execute({ chatRoomId, days: dayCount });
    return NextResponse.json(messages);
  } catch (error) {
    console.error("❌ Error in /api/chats/logs:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

