import { QueryClient } from "@tanstack/react-query";
import PageData from "@/app/components/session/PageData";
import { SbReportRepository } from "@/backend/infrastructure/repositories/SbReportRepository";
import { queryKeys } from "@/config/queryKeys";
import { REPORTED_CHATS_LIMIT } from "@/config/reports";
import { getSessionUser } from "@/utils/auth/getSessionUser";
import { createClient } from "@/utils/supabase/server";
import AdminPage from "./components/AdminPage";

export default async function Page() {
  const user = await getSessionUser();
  const queryClient = new QueryClient();

  if (user) {
    const repository = new SbReportRepository(await createClient());
    await queryClient.prefetchQuery({
      queryKey: queryKeys.reportedChats(false),
      // 운영자가 아니면 null. user는 방금 DB에서 가져왔으므로 역할을 믿을 수 있다.
      queryFn: () =>
        user.userRole === "admin"
          ? repository.getReportedChats(true, REPORTED_CHATS_LIMIT)
          : null,
    });
  }

  return (
    <PageData user={user} queryClient={queryClient}>
      <AdminPage />
    </PageData>
  );
}
