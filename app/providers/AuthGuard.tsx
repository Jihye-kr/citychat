"use client";

import { useUserStore } from "@/app/stores/useUserStore";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AUTH_CONFIG } from "@/config/auth";
import { getReturnPath } from "@/utils/auth/returnPath";

interface AuthGuardProps {
  children: React.ReactNode;
}

export default function AuthGuard({ children }: AuthGuardProps) {
  const user = useUserStore((state) => state.user);
  const isLoggingOut = useUserStore((state) => state.isLoggingOut);
  const setLoggingOut = useUserStore((state) => state.setLoggingOut);
  const router = useRouter();
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;

    // 로그아웃 진행 중일 때는 로직 무시
    if (isLoggingOut) {
      // 메인 페이지 도착시 로그아웃 상태 해제
      if (pathname === "/") {
        setLoggingOut(false);
      }
      return;
    }

    const isProtectedPath = AUTH_CONFIG.protectedPaths.some((path) =>
      pathname.startsWith(path)
    );
    const isAuthPath = AUTH_CONFIG.authPaths.some((path) =>
      pathname.startsWith(path)
    );

    if (isProtectedPath && !user) {
      // 보호된 페이지인데 로그인하지 않은 경우
      router.push("/signin");
    } else if (isAuthPath && user) {
      // 로그인/회원가입 페이지인데 이미 로그인한 경우
      router.push(getReturnPath(window.location.search));
    }
  }, [user, pathname, router, isHydrated, isLoggingOut, setLoggingOut]);

  // 로그인하거나 로그아웃하고 다른 화면으로 옮기면 앞서 받아 둔 화면과 데이터를 버린다.
  // 그대로 두면 뒤로 갈 때 이전 로그인 상태로 그린 화면이 나온다.
  const knownUserId = useRef<number | null>(undefined);
  useEffect(() => {
    const userId = useUserStore.getState().user?.id ?? null;
    if (knownUserId.current !== undefined && knownUserId.current !== userId) {
      if (userId === null) queryClient.clear();
      router.refresh();
    }
    knownUserId.current = userId;
  }, [pathname, router, queryClient]);

  return <>{children}</>;
}

