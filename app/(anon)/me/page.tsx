import { QueryClient } from "@tanstack/react-query";
import { cookies } from "next/headers";
import PageData from "@/app/components/session/PageData";
import { AREAS } from "@/config/areas";
import { queryKeys } from "@/config/queryKeys";
import { getRoomPermission } from "@/utils/area/getRoomPermission";
import { getSessionUser } from "@/utils/auth/getSessionUser";
import MePage from "./components/MePage";

export default async function Page() {
  const user = await getSessionUser();
  const queryClient = new QueryClient();

  if (user) {
    const cookieStore = await cookies();
    for (const { roomId } of AREAS) {
      queryClient.setQueryData(
        queryKeys.roomAccess(user.id, roomId),
        getRoomPermission(user, roomId, cookieStore)
      );
    }
  }

  return (
    <PageData user={user} queryClient={queryClient}>
      <MePage />
    </PageData>
  );
}
