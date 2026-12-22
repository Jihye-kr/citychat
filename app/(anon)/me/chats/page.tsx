import { QueryClient } from "@tanstack/react-query";
import PageData from "@/app/components/session/PageData";
import { GetCurrentUserChatListUsecase } from "@/backend/application/chats/usecases/GetCurrentUserChatListUsecase";
import { SbChatRepository } from "@/backend/infrastructure/repositories/SbChatRepository";
import { MY_CHATS_LIMIT, queryKeys } from "@/config/queryKeys";
import { getSessionUser } from "@/utils/auth/getSessionUser";
import { createClient } from "@/utils/supabase/server";
import MyChatsPage from "./components/MyChatsPage";

export default async function Page() {
  const user = await getSessionUser();
  const queryClient = new QueryClient();

  if (user) {
    const usecase = new GetCurrentUserChatListUsecase(
      new SbChatRepository(await createClient())
    );
    // 실패하면 비워 두고, 화면에서 다시 가져온다.
    await queryClient.prefetchInfiniteQuery({
      queryKey: queryKeys.myChats(MY_CHATS_LIMIT),
      queryFn: () => usecase.execute(user.id, { limit: MY_CHATS_LIMIT }),
      initialPageParam: 0,
    });
  }

  return (
    <PageData user={user} queryClient={queryClient}>
      {/* 로그인하지 않았으면 AuthGuard가 로그인 화면으로 보낸다. */}
      {user && <MyChatsPage />}
    </PageData>
  );
}
