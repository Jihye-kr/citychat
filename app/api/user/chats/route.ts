import { NextRequest, NextResponse } from "next/server";
import { SbChatRepository } from "@/backend/infrastructure/repositories/SbChatRepository";
import { createClient } from "@/utils/supabase/server";
import { GetCurrentUserChatListUsecase } from "@/backend/application/chats/usecases/GetCurrentUserChatListUsecase";
import { getRequestUserId } from "@/utils/auth/getRequestUserId";
import { fromDemoRoomId } from "@/config/demo";
import { getViewerRoomId } from "@/utils/demo/getViewerRoomId";
import { GetChatListRequestDto } from "@/backend/application/chats/dtos/GetChatListRequestDto";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const chatRepository = new SbChatRepository(supabase);
    const getChatListUseCase = new GetCurrentUserChatListUsecase(chatRepository);

    const userId = await getRequestUserId(request);
    if (userId === null) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const requestDto: GetChatListRequestDto = {
      offset: searchParams.get("offset") ? parseInt(searchParams.get("offset")!, 10) : undefined,
      limit: searchParams.get("limit") ? parseInt(searchParams.get("limit")!, 10) : undefined,
      chatRoomId: searchParams.get("chatRoomId") ? getViewerRoomId(request, parseInt(searchParams.get("chatRoomId")!, 10)) ?? undefined : undefined
    };

    const result = await getChatListUseCase.execute(userId, requestDto);

    return NextResponse.json({
      success: true,
      data: {
        ...result,
        items: result.items.map((chat) => ({
          ...chat,
          chatRoomId: fromDemoRoomId(chat.chatRoomId),
        })),
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}
