import {
  dehydrate,
  HydrationBoundary,
  type QueryClient,
} from "@tanstack/react-query";
import type { ReactNode } from "react";
import type { SessionUser } from "@/app/stores/useUserStore";
import { SessionProvider } from "./SessionProvider";

/** 서버에서 확인한 로그인 상태와 미리 가져온 데이터를 화면에 함께 넘긴다. */
export default function PageData({
  user,
  queryClient,
  children,
}: {
  user: SessionUser | null;
  queryClient: QueryClient;
  children: ReactNode;
}) {
  return (
    <SessionProvider user={user}>
      <HydrationBoundary state={dehydrate(queryClient)}>
        {children}
      </HydrationBoundary>
    </SessionProvider>
  );
}
