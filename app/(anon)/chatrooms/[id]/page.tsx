import { QueryClient } from "@tanstack/react-query";
import { cookies, headers } from "next/headers";
import PageData from "@/app/components/session/PageData";
import { GetRecentChatsUseCase } from "@/backend/application/chats/usecases/GetRecentChatUseCase";
import { GetTopTagsByRoomId } from "@/backend/application/top-tags/usecases/GetTopTagsByRoomId";
import { SbChatLogRepository } from "@/backend/infrastructure/repositories/SbChatLogRepository";
import { SbHiddenUserRepository } from "@/backend/infrastructure/repositories/SbHiddenUserRepository";
import { SbTopTagRepository } from "@/backend/infrastructure/repositories/SbTopTagRepository";
import { queryKeys } from "@/config/queryKeys";
import { getRoomPermission } from "@/utils/area/getRoomPermission";
import { getSessionUser } from "@/utils/auth/getSessionUser";
import { getViewerRoomId } from "@/utils/demo/getViewerRoomId";
import { createClient } from "@/utils/supabase/server";
import ChatRoom from "./components/ChatRoom";
import type { Message } from "./types";

/** 화면과 함께 보내는 최근 글의 수. 앞선 글은 화면이 뜬 뒤에 이어서 가져온다. */
const FIRST_MESSAGES = 50;

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ chatId?: string }>;
}) {
  const { id } = await params;
  const { chatId } = await searchParams;
  const roomId = Number(id);
  // 테스트 유저에게는 시연용 방의 글을 보여준다.
  const viewerRoomId = getViewerRoomId(await headers(), roomId);
  const queryClient = new QueryClient();

  const loadUser = async () => {
    const user = await getSessionUser();
    if (!user) return null;

    queryClient.setQueryData(
      queryKeys.roomAccess(user.id, roomId),
      getRoomPermission(user, roomId, await cookies())
    );
    const repository = new SbHiddenUserRepository(await createClient());
    await queryClient.prefetchQuery({
      queryKey: queryKeys.hiddenUsers(user.id),
      queryFn: () => repository.getHiddenUsers(user.id),
    });
    return user;
  };

  const loadMessages = async (): Promise<Message[] | null> => {
    if (viewerRoomId === null) return [];
    const usecase = new GetRecentChatsUseCase(
      new SbChatLogRepository(await createClient())
    );
    const messages = await usecase
      .execute({ chatRoomId: viewerRoomId, days: 30 })
      .catch(() => null);
    if (!messages) return null;
    // 찾아온 글이 있으면 그 글까지 있어야 하므로 모두 보낸다.
    const first = chatId ? messages : messages.slice(-FIRST_MESSAGES);
    // 작성자는 senderNickname으로 보여준다. sender는 톡방 서버가 보낸 새 글에서 쓴다.
    return first.map((chat) => ({ ...chat, sender: "" }));
  };

  const [user, messages] = await Promise.all([
    loadUser(),
    loadMessages(),
    queryClient.prefetchQuery({
      queryKey: queryKeys.topTags(roomId),
      queryFn: () =>
        viewerRoomId === null
          ? []
          : new GetTopTagsByRoomId(new SbTopTagRepository()).execute(
            viewerRoomId
          ),
    }),
  ]);

  return (
    <PageData user={user} queryClient={queryClient}>
      <ChatRoom key={id} roomId={id} initialMessages={messages} />
    </PageData>
  );
}
