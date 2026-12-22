import { QueryClient } from "@tanstack/react-query";
import PageData from "@/app/components/session/PageData";
import { SbHiddenUserRepository } from "@/backend/infrastructure/repositories/SbHiddenUserRepository";
import { queryKeys } from "@/config/queryKeys";
import { getSessionUser } from "@/utils/auth/getSessionUser";
import { createClient } from "@/utils/supabase/server";
import AccountPage from "./components/AccountPage";

export default async function Page() {
  const user = await getSessionUser();
  const queryClient = new QueryClient();

  if (user) {
    const repository = new SbHiddenUserRepository(await createClient());
    await queryClient.prefetchQuery({
      queryKey: queryKeys.hiddenUsers(user.id),
      queryFn: () => repository.getHiddenUsers(user.id),
    });
  }

  return (
    <PageData user={user} queryClient={queryClient}>
      <AccountPage />
    </PageData>
  );
}
