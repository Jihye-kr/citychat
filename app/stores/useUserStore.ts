import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import type { SigninResponseDto } from "@/backend/application/auth/dtos/SigninResponseDto";

export type SessionUser = NonNullable<SigninResponseDto["user"]>;

type UserStore = {
  user: SessionUser | null;
  isLoggingOut: boolean; // 로그아웃 시, AuthGuard 우회용
  setUser: (user: SessionUser) => void;
  clearUser: () => void;
  setLoggingOut: (value: boolean) => void;
};

export const useUserStore = create<UserStore>()(
  devtools(
    persist(
      (set) => ({
        user: null,
        isLoggingOut: false,
        setUser: (user) => set({ user }),
        clearUser: () => set({ user: null }),
        setLoggingOut: (value: boolean) => set({ isLoggingOut: value }),
      }),
      {
        name: "user-storage",
      }
    ),
    { name: "UserStore" }
  )
);
