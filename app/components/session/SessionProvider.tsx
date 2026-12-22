"use client";

import {
  createContext,
  useContext,
  useLayoutEffect,
  type ReactNode,
} from "react";
import { type SessionUser, useUserStore } from "@/app/stores/useUserStore";

/** undefined면 서버에서 로그인을 확인하지 않은 화면이다. */
const ServerUser = createContext<SessionUser | null | undefined>(undefined);

/** 브라우저에 남은 사용자 정보를 서버가 확인한 것으로 맞춘다. */
export function SessionProvider({
  user,
  children,
}: {
  user: SessionUser | null;
  children: ReactNode;
}) {
  // 화면에 그려지기 전에 맞춰서 예전 정보가 잠깐 보이지 않게 한다.
  useLayoutEffect(() => {
    useUserStore.setState({ user });
  }, [user]);

  return <ServerUser.Provider value={user}>{children}</ServerUser.Provider>;
}

/** 로그인한 사용자. 서버가 확인한 화면에서는 처음부터 알 수 있다. */
export function useCurrentUser(): SessionUser | null {
  const serverUser = useContext(ServerUser);
  const storedUser = useUserStore((state) => state.user);

  if (serverUser === undefined) return storedUser;
  // 닉네임을 바꾸면 브라우저 쪽이 더 새롭다.
  return storedUser?.id === serverUser?.id ? storedUser : serverUser;
}
