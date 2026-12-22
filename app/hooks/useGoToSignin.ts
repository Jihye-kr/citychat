"use client";

import { usePathname } from "next/navigation";
import { usePageRouter } from "@/app/components/motion/usePageRouter";
import { useUserStore } from "@/app/stores/useUserStore";

/** 로그인 화면으로 보내고, 로그인하면 지금 화면으로 돌아오게 한다. */
export function useGoToSignin() {
  const router = usePageRouter();
  const pathname = usePathname();
  const clearUser = useUserStore((state) => state.clearUser);

  return () => {
    // 로그인이 만료됐는데 사용자 정보가 남아 있으면 로그인 화면에서 튕겨 나온다.
    clearUser();
    router.push(`/signin?next=${encodeURIComponent(pathname)}`);
  };
}
