import { useMutation } from "@tanstack/react-query";
import { usePageRouter } from "@/app/components/motion/usePageRouter";
import { useUserStore } from "@/app/stores/useUserStore";
import type { SigninResponseDto } from "@/backend/application/auth/dtos/SigninResponseDto";
import { getReturnPath } from "@/utils/auth/returnPath";

const signinAsGuest = async () => {
  const res = await fetch("/api/auth/demo", { method: "POST" });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data as { user: NonNullable<SigninResponseDto["user"]> };
};

/** 가입하지 않고 테스트 유저로 로그인한다. */
export const useDemoSignin = () => {
  const router = usePageRouter();
  const setUser = useUserStore((state) => state.setUser);

  return useMutation({
    mutationFn: signinAsGuest,
    onSuccess: ({ user }) => {
      setUser(user);
      router.push(getReturnPath(window.location.search));
    },
  });
};
